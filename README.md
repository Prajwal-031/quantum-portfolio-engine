[README .md](https://github.com/user-attachments/files/36814612/README.md)
# Q-Bus

Hybrid quantum-classical portfolio engine for discrete-lot Markowitz optimization with operational interlocks.

Q-Bus formulates a cash-constrained, discrete-lot portfolio choice as a Quadratic Unconstrained Binary Optimization (QUBO) problem, samples it with QAOA or VQE, and releases a book only after it passes an exact-search parity check and a set of deterministic software-bus interlocks. The system is paper-only and intended for research, education, and operational workflow prototyping.

---

## Overview

Selecting a portfolio is a combinatorial problem once lots are discrete and cash is finite. Continuous mean-variance solvers ignore the fact that a desk either holds a name or it does not, and that the chosen lots must fit inside a hard budget. Q-Bus treats the decision as a binary optimization problem, maps it to a quantum-sampleable energy function, and then wraps the result in the same kind of release discipline used by flight-software buses.

The engine returns a proposed book (sells and buys) together with telemetry that shows why the proposal was accepted or rejected. Every candidate is checked against exact enumeration on small universes so the quantum sampler can be measured against a known optimum.

---

## Features

- Discrete-lot Markowitz objective encoded as a QUBO with quadratic cash penalty
- QAOA sampler (default p = 3, RX mixer, CVaR aggregation) with VQE fallback
- Exact 2ⁿ enumeration reference and configurable energy-gap parity gate
- Deterministic software-bus interlocks: CRC-32, E-STOP latch, hold, stale-tape veto, sell-before-buy ordering
- Cash-identity tracking and normalized units (budget scaled to 1)
- Mission-console interface (dark theme) for inspecting inputs, samples, interlocks, and the final book
- Reproducible seeded runs for consistent metrics and screenshots
- Paper-only execution — no brokerage connectivity

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Mission Console (UI)                    │
│              TanStack Start + Zustand book store            │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     Software Bus                            │
│  CRC-32 · E-STOP · Hold · Stale-tape · Sell-before-buy     │
└───────────────────────────┬─────────────────────────────────┘
                            │
          ┌─────────────────┴─────────────────┐
          ▼                                   ▼
┌──────────────────────┐          ┌──────────────────────────┐
│   Hybrid Solver      │          │   Exact Reference        │
│  QAOA / VQE sampler  │          │   Full 2ⁿ enumeration    │
│  CVaR aggregation    │          │   Feasible-best energy   │
└──────────┬───────────┘          └────────────┬─────────────┘
           │                                   │
           └──────────────┬────────────────────┘
                          ▼
               ┌─────────────────────┐
               │   Parity / Gap Gate │
               │   + Cash Feasibility│
               └──────────┬──────────┘
                          ▼
               ┌─────────────────────┐
               │  Proposed Book +    │
               │  Telemetry Ring     │
               └─────────────────────┘
```

**Data flow**

1. Market tape (prices, expected returns, covariance) and cash budget enter the bus.
2. Inputs are normalized so the budget equals 1.
3. The QUBO encoder builds the quadratic and linear terms.
4. The hybrid solver samples bit-strings; the exact reference enumerates the full space.
5. The parity gate accepts a sample only if its energy is within the allowed gap of the exact best feasible book and remaining cash is non-negative.
6. Interlocks run last. Any failure (stale tape, checksum mismatch, latched hold or E-STOP) vetoes the proposal.
7. The console displays the accepted book, cash left, overlap, gap, and the bus frame history.

---

## Mathematical Formulation

Let \( x \in \{0,1\}^n \) be the binary vector indicating which lots are held.

\[
E(x) = q\, x^\top \Sigma x - \mu^\top x + \lambda (c^\top x - B)^2
\]

- \( \Sigma \) — covariance matrix (Ledoit–Wolf shrinkage optional)
- \( \mu \) — vector of expected returns
- \( c \) — vector of lot costs (prices)
- \( B \) — available cash budget
- \( q \) — risk aversion
- \( \lambda \) — cash-penalty weight

The quadratic penalty encourages expenditure close to the budget. It does **not** strictly enforce \( c^\top x \le B \). Cash feasibility is therefore checked after sampling:

\[
\text{endingCash} = \text{cash} + \sum \text{sell.ref} - \sum \text{buy.ref}
\]

A book is feasible only when `endingCash ≥ 0`.

**Ising mapping**  
Binary variables are mapped to Ising spins via \( z = 1 - 2x \) so the same energy can be expressed as a sum of Pauli-Z terms suitable for QAOA or VQE.

**Gap**  
\[
\text{gap\%} = \frac{E_{\text{candidate}} - E_{\text{exact}}}{|E_{\text{exact}}|} \times 100
\]

The parity gate accepts the candidate when the gap is within the configured threshold (default ≤ 3 %) and the book is cash-feasible.

---

## Quantum Computing Aspects

- **QUBO → Ising** — The portfolio energy is rewritten as an Ising Hamiltonian.
- **QAOA** — Default sampler. Alternates problem Hamiltonian and RX mixer for a small number of layers (typically p = 3). A classical optimizer tunes the angles. Measured bit-strings are aggregated with CVaR (α = 0.25) so better samples dominate the objective.
- **VQE fallback** — Used when the QAOA run is unstable or a shallower variational ansatz is preferred.
- **Exact reference** — For n ≤ 8–10 the full 2ⁿ space is enumerated. This supplies the ground-truth best feasible energy used by the parity gate.
- **Hybrid loop** — Quantum (or quantum-inspired) sampling proposes candidates; classical post-processing enforces feasibility and interlocks.

The quantum step only proposes. Release authority stays with the deterministic bus.

---

## Software Bus and Interlocks

Inspired by the discipline of NASA cFS and ROS 2 buses:

| Interlock              | Purpose                                      |
|------------------------|----------------------------------------------|
| CRC-32                 | Reject corrupted messages                    |
| Stale-tape veto        | Reject proposals based on outdated prices    |
| Hold latch             | Manual or automatic freeze of order release  |
| E-STOP latch           | Emergency stop that persists until cleared   |
| Sell-before-buy        | Ensure cash is realized before new purchases |
| Parity / gap gate      | Quantum sample must be close to exact best   |
| Cash feasibility       | endingCash ≥ 0                               |

All checks are deterministic and logged in the telemetry ring.

---

## Project Structure

```
q-bus/
├── src/
│   ├── lib/
│   │   ├── engine/
│   │   │   ├── core.ts          # QUBO encode, QAOA/VQE, reconcile, CRC, endingCash
│   │   │   └── ...
│   │   └── og/                  # Open-graph assets
│   ├── routes/                  # TanStack Start console routes
│   └── components/              # Mission-console UI
├── public/                      # Static assets, favicons
├── artifacts/                   # Posters, decks, screenshots
└── README.md
```

Key implementation entry points live in `src/lib/engine/core.ts` (`encodeQubo`, `solveQaoa`, `reconcile`, `crc32`, `endingCash`).

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm or pnpm

### Install and run

```bash
git clone https://github.com/<your-org>/q-bus.git
cd q-bus
npm install
npm run dev
```

Open the mission console in the browser. The default seeded universe is ready for a paper run.

### Reproducible seed

The reference run uses seed `0x51a7c0de`. On that seed the engine reports:

- Cash left: $277.98
- Overlap: 15.8 %
- Gap: +0.00 %
- Target value: $468.72

---

## Example Workflow

1. Load or refresh the market tape.
2. Set risk aversion and cash budget.
3. Run the hybrid solver.
4. Inspect the QAOA samples and the exact-best energy.
5. Confirm the parity gate and all interlocks are green.
6. Review the proposed sells and buys and the final cash position.
7. (Paper only) Export the book or clear the latches for the next cycle.

---

## UI

The console uses a dark mission-control palette:

- Background `#0c0e11`
- Surface `#14171c`
- Primary text `#e7ebf0`
- Status go `#3faf78`
- Status hold `#d16158`

All assets in `public/` and the open-graph configuration are owned by the project.

---

## Limitations

- Quantum sampling is simulated (statevector). No real quantum hardware is required or connected.
- Exact enumeration is practical only for small universes (typically ≤ 10 names).
- The quadratic cash penalty is soft; feasibility is enforced by the post-sampling check.
- Paper-only — the system does not connect to any broker or exchange.

---

## Future Work

- Hardware execution path (IBM Quantum or equivalent) with the same interlock layer
- Larger universes via quantum-inspired classical samplers or embedding
- Explicit knapsack-style repair in place of (or in addition to) the soft penalty
- Additional covariance estimators and transaction-cost terms
- Formal verification of the interlock state machine

---

## Disclaimer

Q-Bus is a research and educational prototype. It generates paper proposals only. It is not a trading system, does not provide investment advice, and must not be used to route live orders.

---

## License

[Choose an appropriate license — MIT recommended for research prototypes.]

---

## Acknowledgements

Built as part of an IBM SkillsBuild internship project exploring the integration of variational quantum algorithms with operational release discipline for discrete portfolio construction.
