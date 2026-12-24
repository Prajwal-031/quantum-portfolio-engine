"""Project 22 cardinality study executed for the QuantumVest submission.

Synthetic 6-asset, 252-day market. Equal-weight portfolios with exactly B=3 names.
Statevector QAOA uses the same Ising map and RX mixer as qubo_encoder.py / hybrid_solver.py.
This is not a Qiskit or AerSimulator run.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from scipy.optimize import minimize

OUT = Path("/workspace/artifacts/quantumvest")
FIG = OUT / "figures"
FIG.mkdir(parents=True, exist_ok=True)

SEED = 42
N = 6
T_DAYS = 252
B = 3
RF = 0.02
PENALTY = 2.0
SHOTS = 4096
TICKERS = ["AAPL", "GOOGL", "JPM", "JNJ", "XOM", "PG"]

NAVY = "#0A1628"
CYAN = "#1493B8"
VIOLET = "#6C5CE7"
GREEN = "#1F8A5B"
ORANGE = "#D4762C"
INK = "#1C2430"
MUTED = "#5C6B7A"
GRID = "#E4E9EF"


def bit_matrix(n: int) -> np.ndarray:
    idx = np.arange(1 << n, dtype=np.uint32)
    return ((idx[:, None] >> np.arange(n - 1, -1, -1)) & 1).astype(np.float64)


def apply_rx(state: np.ndarray, n: int, beta: float) -> np.ndarray:
    c = math.cos(beta)
    s = -1j * math.sin(beta)
    psi = state.reshape([2] * n)
    for q in range(n):
        psi = np.moveaxis(psi, q, 0)
        p0 = c * psi[0] + s * psi[1]
        p1 = s * psi[0] + c * psi[1]
        psi = np.stack([p0, p1], axis=0)
        psi = np.moveaxis(psi, 0, q)
    return psi.reshape(-1)


def evolve(energies: np.ndarray, gammas: np.ndarray, betas: np.ndarray) -> np.ndarray:
    n = int(round(math.log2(len(energies))))
    psi = np.full(len(energies), 1.0 / math.sqrt(len(energies)), dtype=np.complex128)
    for gamma, beta in zip(gammas, betas):
        psi = np.exp(-1j * float(gamma) * energies) * psi
        psi = apply_rx(psi, n, float(beta))
    return psi


def make_market(seed: int) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    rng = np.random.default_rng(seed)
    drift = np.array([0.18, 0.16, 0.11, 0.08, 0.09, 0.07])
    vol = np.array([0.28, 0.26, 0.22, 0.14, 0.24, 0.13])
    corr = np.array(
        [
            [1.00, 0.72, 0.34, 0.16, 0.22, 0.18],
            [0.72, 1.00, 0.30, 0.14, 0.20, 0.16],
            [0.34, 0.30, 1.00, 0.28, 0.48, 0.24],
            [0.16, 0.14, 0.28, 1.00, 0.12, 0.46],
            [0.22, 0.20, 0.48, 0.12, 1.00, 0.14],
            [0.18, 0.16, 0.24, 0.46, 0.14, 1.00],
        ]
    )
    # Nearest correlation: shift eigenvalues if needed.
    eigvals, eigvecs = np.linalg.eigh(corr)
    eigvals = np.clip(eigvals, 1e-6, None)
    corr = eigvecs @ np.diag(eigvals) @ eigvecs.T
    d = np.sqrt(np.diag(corr))
    corr = corr / np.outer(d, d)
    np.fill_diagonal(corr, 1.0)
    shocks = rng.standard_normal((T_DAYS, N)) @ np.linalg.cholesky(corr).T
    dt = 1.0 / 252.0
    log_ret = (drift - 0.5 * vol**2) * dt + vol * math.sqrt(dt) * shocks
    prices = 100.0 * np.exp(np.cumsum(log_ret, axis=0))
    simple = prices[1:] / prices[:-1] - 1.0
    mu = simple.mean(axis=0) * 252.0
    sigma = np.cov(simple, rowvar=False, ddof=1) * 252.0
    sigma = 0.5 * (sigma + sigma.T)
    return prices, mu, sigma, corr


def build_qubo(mu: np.ndarray, sigma: np.ndarray, weight: float, scale_r: float, scale_v: float) -> tuple[np.ndarray, float]:
    qubo = np.zeros((N, N))
    wr = (1.0 - weight) / scale_r
    wv = weight / scale_v
    for i in range(N):
        qubo[i, i] = (
            wv * sigma[i, i]
            - wr * mu[i]
            + PENALTY * (1.0 - 2.0 * B)
        )
        for j in range(i + 1, N):
            qubo[i, j] = 2.0 * wv * sigma[i, j] + 2.0 * PENALTY
    offset = PENALTY * (B**2)
    return qubo, offset


def qubo_energy(qubo: np.ndarray, offset: float, bits: np.ndarray) -> np.ndarray:
    return np.sum((bits @ qubo) * bits, axis=1) + offset


def to_ising(qubo: np.ndarray, offset: float) -> tuple[np.ndarray, np.ndarray, float]:
    linear = np.zeros(N)
    quad = np.zeros((N, N))
    for i in range(N):
        couple = sum(qubo[min(i, j), max(i, j)] for j in range(N) if j != i)
        linear[i] = -0.5 * qubo[i, i] - 0.25 * couple
        for j in range(i + 1, N):
            quad[i, j] = 0.25 * qubo[i, j]
    energy_offset = 0.5 * float(np.sum(np.diag(qubo))) + 0.25 * float(np.sum(np.triu(qubo, k=1))) + offset
    return linear, quad, energy_offset


def ising_energy(linear: np.ndarray, quad: np.ndarray, offset: float, bits: np.ndarray) -> np.ndarray:
    spins = 1.0 - 2.0 * bits
    return spins @ linear + np.sum((spins @ quad) * spins, axis=1) + offset


def portfolio_rows(bits: np.ndarray, mu: np.ndarray, sigma: np.ndarray) -> list[dict]:
    rows = []
    for i, x in enumerate(bits):
        k = int(x.sum())
        if k != B:
            continue
        w = x / B
        ret = float(mu @ w)
        var = float(w @ sigma @ w)
        vol = math.sqrt(max(var, 0.0))
        sharpe = (ret - RF) / vol if vol > 1e-12 else float("nan")
        rows.append(
            {
                "index": i,
                "bitstring": "".join(str(int(v)) for v in x),
                "names": [TICKERS[j] for j, v in enumerate(x) if v],
                "return": ret,
                "volatility": vol,
                "sharpe": sharpe,
            }
        )
    return rows


def pareto(rows: list[dict]) -> list[dict]:
    keep = []
    for p in rows:
        dominated = False
        for q in rows:
            if q["bitstring"] == p["bitstring"]:
                continue
            if q["return"] >= p["return"] - 1e-12 and q["volatility"] <= p["volatility"] + 1e-12:
                if q["return"] > p["return"] + 1e-12 or q["volatility"] < p["volatility"] - 1e-12:
                    dominated = True
                    break
        if not dominated:
            keep.append(p)
    return sorted(keep, key=lambda r: r["volatility"])


def hypervolume(front: list[dict], ref_vol: float, ref_ret: float) -> float:
    pts = [p for p in front if p["volatility"] < ref_vol and p["return"] > ref_ret]
    pts = sorted(pts, key=lambda p: p["volatility"])
    area = 0.0
    for i, p in enumerate(pts):
        nxt = pts[i + 1]["volatility"] if i + 1 < len(pts) else ref_vol
        area += (nxt - p["volatility"]) * (p["return"] - ref_ret)
    return float(area)


def optimize_qaoa(energies: np.ndarray, depth: int, starts: list[np.ndarray], maxiter: int = 100) -> dict:
    trace_best: list[float] = []

    def objective(params: np.ndarray) -> float:
        gammas = params[:depth]
        betas = params[depth:]
        psi = evolve(energies, gammas, betas)
        value = float(np.dot(np.abs(psi) ** 2, energies))
        if not trace_best or value < trace_best[-1]:
            trace_best.append(value)
        else:
            trace_best.append(trace_best[-1])
        return value

    best = None
    best_trace: list[float] = []
    for start in starts:
        trace_best = []
        res = minimize(objective, start, method="COBYLA", options={"maxiter": maxiter, "rhobeg": 0.25})
        if best is None or res.fun < best.fun:
            best = res
            best_trace = list(trace_best)
    assert best is not None
    params = best.x
    psi = evolve(energies, params[:depth], params[depth:])
    probs = np.abs(psi) ** 2
    return {
        "params": params,
        "energy": float(best.fun),
        "probs": probs,
        "trace": best_trace,
        "nfev": int(best.nfev),
    }


def starts_for(depth: int, warm: np.ndarray | None, rng: np.random.Generator, k: int) -> list[np.ndarray]:
    out = []
    if warm is not None:
        out.append(warm.copy())
        for _ in range(2):
            out.append(warm + rng.normal(0.0, 0.08, size=warm.shape))
    for _ in range(k):
        out.append(np.concatenate([rng.uniform(0.05, 1.2, depth), rng.uniform(0.05, 0.9, depth)]))
    return out


def sample_stats(probs: np.ndarray, energies: np.ndarray, bits: np.ndarray, rng: np.random.Generator, shots: int, ground: int) -> dict:
    draw = rng.choice(len(probs), size=shots, p=probs)
    counts = np.bincount(draw, minlength=len(probs))
    feas_mask = bits.sum(axis=1) == B
    feas_rate = float(counts[feas_mask].sum() / shots)
    exact_mass = float(probs[feas_mask].sum())
    order = np.argsort(energies)
    best_feasible = next(int(i) for i in order if feas_mask[i])
    ranked = sorted(((int(i), int(c)) for i, c in enumerate(counts) if c and feas_mask[i]), key=lambda ic: energies[ic[0]])
    mode = max(((int(i), int(c)) for i, c in enumerate(counts) if c and feas_mask[i]), key=lambda ic: ic[1], default=(-1, 0))
    return {
        "shots": shots,
        "feasibility_rate": feas_rate,
        "exact_feasible_mass": exact_mass,
        "p_ground": float(probs[ground]),
        "p_best_feasible": float(probs[best_feasible]),
        "best_feasible_index": best_feasible,
        "shot_best_index": ranked[0][0] if ranked else -1,
        "shot_best_count": ranked[0][1] if ranked else 0,
        "shot_mode_index": mode[0],
        "shot_mode_count": mode[1],
        "empirical_p_ground": float(counts[ground] / shots),
    }


def readout_mix(probs: np.ndarray, p_flip: float) -> np.ndarray:
    n = int(round(math.log2(len(probs))))
    out = np.zeros_like(probs)
    for src, p in enumerate(probs):
        if p < 1e-15:
            continue
        for dst in range(len(probs)):
            flips = int(src ^ dst).bit_count()
            out[dst] += p * (p_flip**flips) * ((1.0 - p_flip) ** (n - flips))
    return out


def style_ax(ax) -> None:
    ax.set_facecolor("white")
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_color("#D5DCE4")
    ax.spines["bottom"].set_color("#D5DCE4")
    ax.tick_params(colors=INK, labelsize=9)
    ax.grid(axis="y", color=GRID, linewidth=0.6)
    ax.set_axisbelow(True)


def main() -> None:
    prices, mu, sigma, corr = make_market(SEED)
    bits = bit_matrix(N)
    raw_r = bits @ mu
    raw_v = np.einsum("bi,ij,bj->b", bits, sigma, bits)
    feas = bits.sum(axis=1) == B
    scale_r = float(raw_r[feas].max() - raw_r[feas].min())
    scale_v = float(raw_v[feas].max() - raw_v[feas].min())
    books = portfolio_rows(bits, mu, sigma)
    by_bits = {row["bitstring"]: row for row in books}
    front = pareto(books)
    ref_vol = max(r["volatility"] for r in books) * 1.05
    ref_ret = min(r["return"] for r in books) - 0.02
    hv_exact = hypervolume(front, ref_vol, ref_ret)
    sharpe_best = max(books, key=lambda r: r["sharpe"])
    min_risk = min(books, key=lambda r: r["volatility"])
    max_ret = max(books, key=lambda r: r["return"])

    # Identity check on one weight.
    qubo, offset = build_qubo(mu, sigma, 0.5, scale_r, scale_v)
    e_qubo = qubo_energy(qubo, offset, bits)
    h, j, e0 = to_ising(qubo, offset)
    e_ising = ising_energy(h, j, e0, bits)
    if float(np.max(np.abs(e_qubo - e_ising))) > 1e-8:
        raise SystemExit("QUBO and Ising energies diverged")

    weights = [round(i / 10, 1) for i in range(11)]
    rng = np.random.default_rng(7)
    sweep = []
    warm = None
    featured = None
    for w in weights:
        q, off = build_qubo(mu, sigma, w, scale_r, scale_v)
        energies = qubo_energy(q, off, bits)
        ground = int(np.argmin(energies))
        n_starts = 6 if warm is None else 3
        solved = optimize_qaoa(energies, 2, starts_for(2, warm, rng, n_starts), maxiter=90)
        warm = solved["params"]
        stats = sample_stats(solved["probs"], energies, bits, rng, SHOTS, ground)
        best_row = by_bits.get("".join(str(int(v)) for v in bits[stats["best_feasible_index"]]))
        qaoa_row = by_bits.get("".join(str(int(v)) for v in bits[stats["shot_best_index"]])) if stats["shot_best_index"] >= 0 else None
        exact_row = by_bits.get("".join(str(int(v)) for v in bits[ground]))
        if exact_row is None:
            exact_bits = "".join(str(int(v)) for v in bits[ground])
            exact_row = {"bitstring": exact_bits, "names": [], "return": None, "volatility": None, "sharpe": None, "feasible": False}
        else:
            exact_row = {**exact_row, "feasible": True}
        record = {
            "w": w,
            "exact_bitstring": "".join(str(int(v)) for v in bits[ground]),
            "exact_feasible": bool(feas[ground]),
            "exact_energy": float(energies[ground]),
            "qaoa_energy": solved["energy"],
            "gap": float(solved["energy"] - energies[ground]),
            "p_ground": stats["p_ground"],
            "feasible_mass": stats["exact_feasible_mass"],
            "shot_feasibility": stats["feasibility_rate"],
            "qaoa_best_bitstring": qaoa_row["bitstring"] if qaoa_row else None,
            "qaoa_names": qaoa_row["names"] if qaoa_row else [],
            "exact_names": [TICKERS[i] for i, v in enumerate(bits[ground]) if v],
            "gammas": [float(x) for x in solved["params"][:2]],
            "betas": [float(x) for x in solved["params"][2:]],
        }
        sweep.append(record)
        if abs(w - 0.5) < 1e-9:
            featured = {
                "solved": solved,
                "energies": energies,
                "stats": stats,
                "qubo": q,
                "offset": off,
                "ground": ground,
            }

    assert featured is not None
    discovered = []
    seen = set()
    for row in sweep:
        bstr = row["qaoa_best_bitstring"]
        if bstr and bstr not in seen and bstr in by_bits:
            seen.add(bstr)
            discovered.append(by_bits[bstr])
    qaoa_front = pareto(discovered)
    hv_qaoa = hypervolume(qaoa_front, ref_vol, ref_ret)

    # Depth study at w = 0.5, independent restarts.
    depth_rows = []
    energies = featured["energies"]
    ground = featured["ground"]
    for depth in (1, 2, 3):
        solved = optimize_qaoa(energies, depth, starts_for(depth, None, rng, 8), maxiter=110)
        stats = sample_stats(solved["probs"], energies, bits, rng, SHOTS, ground)
        depth_rows.append(
            {
                "p": depth,
                "gap": float(solved["energy"] - energies[ground]),
                "p_ground": stats["p_ground"],
                "feasible_mass": stats["exact_feasible_mass"],
                "shot_feasibility": stats["feasibility_rate"],
                "rzz": 15 * depth,
                "cx_equivalent": 30 * depth,
                "logical_depth": 1 + depth * (1 + (N - 1) + 1),
                "trace": solved["trace"] if depth == 2 else [],
            }
        )

    # Shot sensitivity on the featured p=2 distribution.
    probs = featured["solved"]["probs"]
    shot_rows = []
    for shots in (256, 1024, 4096):
        stats = sample_stats(probs, energies, bits, np.random.default_rng(99), shots, ground)
        shot_rows.append(
            {
                "shots": shots,
                "empirical_p_ground": stats["empirical_p_ground"],
                "shot_feasibility": stats["feasibility_rate"],
                "exact_p_ground": stats["p_ground"],
            }
        )

    # Readout noise, then a labeled global mixture. Not an AerSimulator model.
    noisy = readout_mix(probs, 0.03)
    mix = 0.85 * probs + 0.15 / len(probs)
    noisy_mix = readout_mix(mix, 0.03)
    noise_rows = []
    for name, dist in (("Ideal statevector", probs), ("3% readout flips", noisy), ("15% uniform mix + 3% readout", noisy_mix)):
        stats = sample_stats(dist / dist.sum(), energies, bits, np.random.default_rng(123), SHOTS, ground)
        noise_rows.append(
            {
                "model": name,
                "p_ground": float(dist[ground]),
                "feasible_mass": float(dist[feas].sum()),
                "shot_feasibility": stats["feasibility_rate"],
            }
        )

    h, j, e0 = to_ising(featured["qubo"], featured["offset"])
    gammas = featured["solved"]["params"][:2]
    betas = featured["solved"]["params"][2:]
    gamma = float(gammas[0])
    beta = float(betas[0])

    # ---- figures ----
    plt.rcParams.update({"font.family": "DejaVu Sans", "text.color": INK, "axes.labelcolor": INK})

    fig, ax = plt.subplots(figsize=(7.2, 3.6), dpi=160)
    style_ax(ax)
    for i, name in enumerate(TICKERS):
        ax.plot(prices[:, i], lw=1.4, label=name)
    ax.legend(ncol=6, frameon=False, fontsize=8, loc="upper left")
    ax.set_xlabel("Trading day")
    ax.set_ylabel("Synthetic price (start = 100)")
    ax.set_title("Synthetic prices, seed 42 — not market history", loc="left", fontsize=11, color=NAVY)
    fig.tight_layout()
    fig.savefig(FIG / "prices.png")
    plt.close()

    fig, ax = plt.subplots(figsize=(6.4, 3.4), dpi=160)
    style_ax(ax)
    colors = [CYAN if v >= 0 else ORANGE for v in mu]
    ax.bar(TICKERS, mu * 100, color=colors)
    ax.set_ylabel("Annualized mean return (%)")
    ax.set_title("Expected return from the synthetic sample", loc="left", fontsize=11, color=NAVY)
    fig.tight_layout()
    fig.savefig(FIG / "returns.png")
    plt.close()

    daily = np.diff(np.log(prices), axis=0)
    sample_corr = np.corrcoef(daily, rowvar=False)
    fig, ax = plt.subplots(figsize=(5.2, 4.4), dpi=160)
    im = ax.imshow(sample_corr, cmap="coolwarm", vmin=-1, vmax=1)
    ax.set_xticks(range(N), TICKERS, fontsize=8)
    ax.set_yticks(range(N), TICKERS, fontsize=8)
    for i in range(N):
        for k in range(N):
            ax.text(k, i, f"{sample_corr[i, k]:.2f}", ha="center", va="center", fontsize=7, color=INK)
    fig.colorbar(im, ax=ax, fraction=0.046, pad=0.04)
    ax.set_title("Sample correlation of log returns", loc="left", fontsize=11, color=NAVY)
    fig.tight_layout()
    fig.savefig(FIG / "correlation.png")
    plt.close()

    fig, ax = plt.subplots(figsize=(6.8, 4.2), dpi=160)
    style_ax(ax)
    ax.scatter([r["volatility"] * 100 for r in books], [r["return"] * 100 for r in books], s=36, c="#C5CED8", label="Feasible (20)", zorder=2)
    ax.plot([r["volatility"] * 100 for r in front], [r["return"] * 100 for r in front], color=NAVY, lw=1.4, label="Exact Pareto", zorder=3)
    ax.scatter([r["volatility"] * 100 for r in front], [r["return"] * 100 for r in front], s=42, c=NAVY, zorder=4)
    if qaoa_front:
        ax.scatter(
            [r["volatility"] * 100 for r in qaoa_front],
            [r["return"] * 100 for r in qaoa_front],
            s=90,
            marker="*",
            c=CYAN,
            label="QAOA non-dominated",
            zorder=5,
        )
    ax.scatter([sharpe_best["volatility"] * 100], [sharpe_best["return"] * 100], s=70, facecolors="none", edgecolors=ORANGE, lw=1.6, label="Max Sharpe", zorder=6)
    ax.set_xlabel("Volatility (%)")
    ax.set_ylabel("Expected return (%)")
    ax.legend(frameon=False, fontsize=8)
    ax.set_title("Equal-weight books, B = 3", loc="left", fontsize=11, color=NAVY)
    fig.tight_layout()
    fig.savefig(FIG / "pareto.png")
    plt.close()

    fig, ax = plt.subplots(figsize=(7.2, 3.5), dpi=160)
    style_ax(ax)
    ax.grid(False)
    palette = ["#0A1628", "#1493B8", "#6C5CE7", "#1F8A5B", "#D4762C", "#8AA0B8"]
    for i, name in enumerate(TICKERS):
        ys = [1 if name in row["exact_names"] else 0 for row in sweep]
        left = np.array([row["w"] for row in sweep]) - 0.04
        ax.bar(left + i * 0.012, ys, width=0.012, color=palette[i], label=name)
    ax.set_yticks([0, 1], ["Out", "In"])
    ax.set_xlabel("Risk weight w")
    ax.set_xlim(-0.08, 1.08)
    ax.legend(ncol=6, frameon=False, fontsize=8, loc="upper center", bbox_to_anchor=(0.5, 1.18))
    ax.set_title("Exact ground state as w moves from return to risk", loc="left", fontsize=11, color=NAVY)
    fig.tight_layout()
    fig.savefig(FIG / "composition.png")
    plt.close()

    trace = depth_rows[1]["trace"]
    fig, ax = plt.subplots(figsize=(6.4, 3.3), dpi=160)
    style_ax(ax)
    ax.plot(trace, color=CYAN, lw=1.6)
    ax.axhline(float(energies[ground]), color=NAVY, lw=1, ls="--", label="Exact minimum")
    ax.set_xlabel("Improving evaluation")
    ax.set_ylabel("Expected energy")
    ax.legend(frameon=False, fontsize=8)
    ax.set_title("COBYLA at w = 0.5, p = 2", loc="left", fontsize=11, color=NAVY)
    fig.tight_layout()
    fig.savefig(FIG / "convergence.png")
    plt.close()

    fig, ax = plt.subplots(figsize=(6.2, 3.3), dpi=160)
    style_ax(ax)
    ax.bar([str(r["p"]) for r in depth_rows], [r["p_ground"] * 100 for r in depth_rows], color=[VIOLET, CYAN, GREEN])
    ax.set_xlabel("QAOA depth p")
    ax.set_ylabel("Ground-state probability (%)")
    ax.set_title("Depth at the balanced weight w = 0.5", loc="left", fontsize=11, color=NAVY)
    fig.tight_layout()
    fig.savefig(FIG / "depth.png")
    plt.close()

    fig, ax = plt.subplots(figsize=(6.6, 3.4), dpi=160)
    style_ax(ax)
    ax.barh([r["model"] for r in noise_rows], [r["feasible_mass"] * 100 for r in noise_rows], color=[GREEN, CYAN, ORANGE])
    ax.set_xlabel("Probability mass on exactly 3 assets (%)")
    ax.set_title("Noise is a classical mixture, not a device model", loc="left", fontsize=11, color=NAVY)
    fig.tight_layout()
    fig.savefig(FIG / "noise.png")
    plt.close()

    # Circuit-derived angles for layer 1.
    fig, axes = plt.subplots(1, 2, figsize=(7.4, 3.6), dpi=160, gridspec_kw={"width_ratios": [1, 1.35]})
    rz = 2 * gamma * h
    axes[0].barh(TICKERS[::-1], rz[::-1], color=CYAN)
    axes[0].axvline(0, color="#D5DCE4", lw=0.8)
    axes[0].set_xlabel("RZ angle = 2γh")
    axes[0].set_title("Layer 1 linear terms", loc="left", fontsize=10, color=NAVY)
    rzz = np.zeros((N, N))
    for i in range(N):
        for k in range(i + 1, N):
            rzz[i, k] = rzz[k, i] = 2 * gamma * j[i, k]
    im = axes[1].imshow(rzz, cmap="coolwarm")
    axes[1].set_xticks(range(N), TICKERS, fontsize=7, rotation=45)
    axes[1].set_yticks(range(N), TICKERS, fontsize=7)
    axes[1].set_title("Layer 1 RZZ angle = 2γJ", loc="left", fontsize=10, color=NAVY)
    fig.colorbar(im, ax=axes[1], fraction=0.046, pad=0.04)
    fig.tight_layout()
    fig.savefig(FIG / "angles.png")
    plt.close()

    def pack_book(row: dict) -> dict:
        return {
            "bitstring": row["bitstring"],
            "names": row["names"],
            "return_pct": round(row["return"] * 100, 2),
            "vol_pct": round(row["volatility"] * 100, 2),
            "sharpe": round(row["sharpe"], 3),
        }

    w0 = next(r for r in sweep if r["w"] == 0.0)
    w1 = next(r for r in sweep if r["w"] == 1.0)
    w5 = next(r for r in sweep if r["w"] == 0.5)
    result = {
        "seed": SEED,
        "tickers": TICKERS,
        "days": T_DAYS,
        "budget_assets": B,
        "penalty": PENALTY,
        "risk_free": RF,
        "mu": [round(float(v), 5) for v in mu],
        "scale_r": scale_r,
        "scale_v": scale_v,
        "n_states": 64,
        "n_feasible": int(feas.sum()),
        "ising_max_abs_error": float(np.max(np.abs(e_qubo - e_ising))),
        "hypervolume_reference": {"vol": ref_vol, "ret": ref_ret},
        "hypervolume_exact": hv_exact,
        "hypervolume_qaoa": hv_qaoa,
        "exact_pareto_count": len(front),
        "qaoa_pareto_count": len(qaoa_front),
        "qaoa_recovered_exact_pareto": len({r["bitstring"] for r in qaoa_front} & {r["bitstring"] for r in front}),
        "min_risk": pack_book(min_risk),
        "max_return": pack_book(max_ret),
        "max_sharpe": pack_book(sharpe_best),
        "sweep_ends": {"w0": w0, "w05": w5, "w1": w1},
        "depth": [{k: v for k, v in row.items() if k != "trace"} for row in depth_rows],
        "shots": shot_rows,
        "noise": noise_rows,
        "layer1": {
            "gamma": gamma,
            "beta": beta,
            "rx_angle": 2 * beta,
            "h": [round(float(v), 5) for v in h],
            "rz": [round(float(v), 5) for v in (2 * gamma * h)],
        },
        "qubo_diagonal": [round(float(v), 5) for v in np.diag(featured["qubo"])],
        "books": [pack_book(r) for r in sorted(books, key=lambda r: -r["sharpe"])],
        "exact_pareto": [pack_book(r) for r in front],
        "qaoa_pareto": [pack_book(r) for r in qaoa_front],
        "sweep": sweep,
        "combinatorics": {
            "6_3": math.comb(6, 3),
            "10_5": math.comb(10, 5),
            "20_10": math.comb(20, 10),
            "30_15": math.comb(30, 15),
            "50_25": math.comb(50, 25),
        },
    }
    (OUT / "results.json").write_text(json.dumps(result, indent=2))
    print(json.dumps({k: result[k] for k in ("min_risk", "max_return", "max_sharpe", "hypervolume_exact", "hypervolume_qaoa", "exact_pareto_count", "qaoa_pareto_count", "qaoa_recovered_exact_pareto", "depth", "noise", "sweep_ends", "ising_max_abs_error", "mu")}, indent=2))


if __name__ == "__main__":
    main()
