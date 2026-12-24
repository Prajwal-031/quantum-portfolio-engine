import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import type { Backend, PhaseName } from "@/lib/engine/core";
import { hex32 } from "@/lib/engine/core";
import { pct, px, signedPctPoints, usd, vetoText } from "@/lib/format";
import { FEED_TTL_MS, useBook } from "@/lib/store";
import { cn } from "@/lib/utils";
import { UNIVERSE, realizedVol } from "@/lib/engine/tape";

const PHASES: { id: PhaseName; label: string }[] = [
  { id: "ingest", label: "Tape" },
  { id: "encode", label: "QUBO" },
  { id: "solve", label: "Solve" },
  { id: "benchmark", label: "Parity" },
  { id: "interlock", label: "Checks" },
];

const BACKENDS: { value: Backend; label: string }[] = [
  { value: "qaoa", label: "QAOA" },
  { value: "vqe", label: "VQE" },
  { value: "exact", label: "Exact" },
  { value: "auto", label: "Auto" },
];

export function Console() {
  const book = useBook();

  useEffect(() => {
    useBook.getState().boot();
    const id = window.setInterval(() => useBook.getState().pulse(Date.now()), 500);
    return () => window.clearInterval(id);
  }, []);

  const age = book.linked ? Math.max(0, book.now - book.lastStep) : 0;
  const feedOk = !book.linked || age < FEED_TTL_MS;
  const symbols = book.result?.problem.mu.map((row) => row.symbol) ?? book.selected;

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background px-4 py-3">
        <div className="mx-auto flex max-w-6xl flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-xs tracking-widest text-muted-foreground">PAPER BOOK</p>
              <h1 className="text-lg font-medium tracking-tight">Q-Bus</h1>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <Button onClick={() => void book.run()} disabled={book.running || book.estop}>
                {book.running ? "Working" : "Run book"}
              </Button>
              <Button variant={book.estop ? "primary" : "destructive"} onClick={book.toggleEstop}>
                {book.estop ? "Release hold" : "Engage hold"}
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Status ok={!book.estop} label={book.estop ? "Safe" : "Active"} />
            <Status ok={feedOk} label={book.linked ? (feedOk ? `Link ${Math.ceil(age / 100) / 10}s` : "Link stale") : "Link syncing"} />
            <Status
              ok={book.result ? book.result.benchmark.parityPassed : true}
              label={book.result ? (book.result.benchmark.parityPassed ? "Parity pass" : "Parity fail") : "Parity idle"}
            />
            <Status ok={!book.crcFault} label={book.crcFault ? `${book.crcFault.symbol} CRC` : "CRC clear"} />
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-4 px-4 py-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <section className="rounded-2xl border border-border bg-card p-4 lg:self-start">
          <h2 className="text-sm font-medium">Book</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Binary lots. Cash is the budget. Sells are priced first, then buys.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {UNIVERSE.map((asset) => {
              const on = book.selected.includes(asset.symbol);
              return (
                <button
                  key={asset.symbol}
                  type="button"
                  aria-pressed={on}
                  onClick={() => book.toggleSymbol(asset.symbol)}
                  className={cn(
                    "min-h-11 rounded-md border px-3 text-sm transition-[background-color,border-color,color] duration-150",
                    on ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground",
                  )}
                >
                  {asset.symbol}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">At least two names. Deselecting clears that lot.</p>

          <Field label="Cash" value={usd(book.budget)}>
            <Slider label="Cash" min={240} max={1600} step={20} value={book.budget} onValueChange={book.setBudget} />
          </Field>
          <Field label="Risk aversion" value={book.risk.toFixed(1)}>
            <Slider label="Risk aversion" min={0.1} max={2.5} step={0.1} value={book.risk} onValueChange={book.setRisk} />
          </Field>

          <div className="mt-4 flex flex-col gap-2">
            {book.selected.map((symbol) => {
              const asset = UNIVERSE.find((item) => item.symbol === symbol);
              const lots = book.holdings[symbol] ?? 0;
              return (
                <div key={symbol} className="flex min-h-11 items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm">{symbol}</p>
                    <p className="truncate text-xs text-muted-foreground">{asset?.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="grid size-11 place-items-center rounded-md border border-border text-sm"
                      onClick={() => book.setHolding(symbol, lots - 1)}
                      aria-label={`Remove a ${symbol} lot`}
                    >
                      −
                    </button>
                    <span className="w-4 text-center font-mono text-sm tabular-nums">{lots}</span>
                    <button
                      type="button"
                      className="grid size-11 place-items-center rounded-md border border-border text-sm"
                      onClick={() => book.setHolding(symbol, lots + 1)}
                      aria-label={`Add a ${symbol} lot`}
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-xs text-muted-foreground">Solver</p>
          <Segmented value={book.backend} options={BACKENDS} onChange={book.setBackend} />
          <p className="mt-2 text-xs text-muted-foreground">
            Auto uses exact search up to three names, then QAOA. VQE minimizes expected energy. QAOA minimizes CVaR.
          </p>

          <p className="mt-4 text-xs text-muted-foreground">QAOA depth</p>
          <Segmented
            value={book.layers}
            options={[1, 2, 3, 4].map((value) => ({ value, label: String(value) }))}
            onChange={book.setLayers}
          />
          <p className="mt-4 text-xs text-muted-foreground">Shots</p>
          <Segmented
            value={book.shots}
            options={[512, 1024, 2048, 4096].map((value) => ({ value, label: String(value) }))}
            onChange={book.setShots}
          />

          <Field label="Concentration cap" value={pct(book.limits.maxWeight)}>
            <Slider
              label="Concentration cap"
              min={0.25}
              max={0.8}
              step={0.05}
              value={book.limits.maxWeight}
              onValueChange={(value) => book.setLimit("maxWeight", value)}
            />
          </Field>
          <Field label="Volatility cap" value={pct(book.limits.maxVol)}>
            <Slider
              label="Volatility cap"
              min={0.15}
              max={0.7}
              step={0.05}
              value={book.limits.maxVol}
              onValueChange={(value) => book.setLimit("maxVol", value)}
            />
          </Field>

          <label className="mt-4 flex min-h-11 items-center justify-between gap-3">
            <span>
              <span className="block text-sm">Require parity gate</span>
              <span className="block text-xs text-muted-foreground">Hold the book if QAOA is more than 3% off exact.</span>
            </span>
            <Switch checked={book.requireParity} onCheckedChange={book.setRequireParity} />
          </label>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={book.toggleFreeze}>
              {book.frozen ? "Resume tape" : "Freeze tape"}
            </Button>
            <Button variant="secondary" onClick={() => book.injectCrc(book.selected[0] ?? "AAPL")}>
              Bad CRC
            </Button>
          </div>
        </section>

        <div className="flex min-w-0 flex-col gap-4">
          <PhaseRail phase={book.phase} timings={book.result?.timings} />

          <section className="rounded-2xl border border-border bg-card px-4 pt-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-medium">Market</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Session prints. Covariance is Ledoit–Wolf shrunk when you run.
                </p>
              </div>
              <p className="font-mono text-xs text-muted-foreground tabular-nums">
                {book.frozen ? "Frozen" : "Live"}
              </p>
            </div>
            <div className="mt-2">
              {book.selected.map((symbol) => {
                const asset = UNIVERSE.find((item) => item.symbol === symbol);
                const series = book.history[symbol] ?? [];
                const price = series.at(-1) ?? 0;
                const fault = book.crcFault?.symbol === symbol;
                return (
                  <div
                    key={symbol}
                    className="grid grid-cols-[minmax(0,1fr)_6.5rem] items-center gap-3 border-b border-border py-3 last:border-b-0"
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-sm">{symbol}</span>
                        <span className="truncate text-xs text-muted-foreground">{asset?.name}</span>
                        {fault ? <span className="text-xs text-destructive">Dropped</span> : null}
                      </div>
                      <p className="mt-1 font-mono text-sm tabular-nums">{px(price)}</p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        realized {pct(realizedVol(series), 1)}
                      </p>
                    </div>
                    <Spark values={series} />
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-4" aria-live="polite">
            <h2 className="text-sm font-medium">Guardrails</h2>
            {!book.result && !book.error ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Run the book to encode a QUBO, read a bitstring, and see whether the orders clear.
              </p>
            ) : null}
            {book.error ? <p className="mt-3 text-sm text-destructive">{book.error}</p> : null}
            {book.result ? (
              <div className="mt-3">
                <p className="text-sm">
                  {book.result.verdict.passed
                    ? "Orders released on paper."
                    : "Nothing released."}
                </p>
                <p className="mt-1 font-mono text-xs text-muted-foreground tabular-nums">
                  {book.result.problem.id} · target {usd(book.result.verdict.targetNotional)} · vol{" "}
                  {pct(book.result.verdict.volatility, 1)} · cash left {usd(book.result.verdict.endingCash)}
                </p>
                {book.estop ? (
                  <p className="mt-2 text-xs text-muted-foreground">Hold is latched. This is the last paper run.</p>
                ) : null}
                <ul className="mt-3 flex flex-col gap-2">
                  {book.result.verdict.vetoes.map((code) => (
                    <li key={code} className="text-sm">
                      {vetoText(code)}
                    </li>
                  ))}
                </ul>
                {book.result.verdict.weights.length ? (
                  <div className="mt-4 flex flex-col gap-3">
                    {book.result.verdict.weights.map((row) => (
                      <div key={row.symbol}>
                        <div className="flex items-baseline justify-between gap-3 text-sm">
                          <span className="font-mono">
                            {row.symbol}
                            <span className="text-muted-foreground"> · {row.lots} lot{row.lots === 1 ? "" : "s"}</span>
                          </span>
                          <span className="font-mono tabular-nums text-muted-foreground">{pct(row.weight)}</span>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${Math.min(100, row.weight * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>

          <section className="rounded-2xl border border-border bg-card p-4">
            <h2 className="text-sm font-medium">Orders</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {book.result && !book.result.verdict.passed
                ? "Preview only. The batch did not leave."
                : "Limit is 25 bps through the session price. Sells sit above buys."}
            </p>
            <div className="mt-3 flex flex-col gap-2">
              {(book.result?.verdict.passed ? book.result.verdict.orders : book.result?.verdict.previewOrders ?? []).map(
                (order) => (
                  <article key={order.id} className="rounded-md border border-border px-3 py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-sm">
                        <span
                          className={cn(
                            "mr-2 inline-block size-1.5 rounded-full align-middle",
                            order.side === "SELL" ? "bg-destructive" : "bg-go",
                          )}
                          aria-hidden="true"
                        />
                        {order.side} {order.lots} {order.symbol}
                      </p>
                      <p className="font-mono text-sm tabular-nums">{px(order.limit)}</p>
                    </div>
                    <p className="mt-1 font-mono text-xs text-muted-foreground tabular-nums">
                      {order.id} · ref {px(order.ref)} · crc {hex32(order.crc)}
                    </p>
                  </article>
                ),
              )}
              {book.result && book.result.verdict.previewOrders.length === 0 ? (
                <p className="text-sm text-muted-foreground">No lot changes survived the filters.</p>
              ) : null}
              {!book.result ? <p className="text-sm text-muted-foreground">No batch yet.</p> : null}
            </div>
          </section>

          <div className="grid gap-4 xl:grid-cols-2">
            <section className="rounded-2xl border border-border bg-card p-4">
              <h2 className="text-sm font-medium">Parity</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                QAOA against full enumeration. The mark is the 3% gate. Continuous can sit below zero because it is allowed to take fractions.
              </p>
              {book.result ? (
                <>
                  <Meter gap={book.result.benchmark.qaoaGapPct} pass={book.result.benchmark.parityPassed} />
                  <table className="mt-4 w-full text-left text-sm">
                    <thead className="text-xs text-muted-foreground">
                      <tr>
                        <th className="py-2 font-medium">Solver</th>
                        <th className="py-2 text-right font-medium">Gap</th>
                        <th className="py-2 text-right font-medium">ms</th>
                      </tr>
                    </thead>
                    <tbody>
                      {book.result.benchmark.rows.map((row) => (
                        <tr key={row.id} className="border-t border-border">
                          <td className="py-2">
                            <span className="block">{row.label}</span>
                            <span className="block text-xs text-muted-foreground">{row.detail}</span>
                          </td>
                          <td className="py-2 text-right font-mono tabular-nums">{signedPctPoints(row.gapPct)}</td>
                          <td className="py-2 text-right font-mono tabular-nums">{row.latencyMs.toFixed(0)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">The gate scores after a run.</p>
              )}
            </section>

            <section className="rounded-2xl border border-border bg-card p-4">
              <h2 className="text-sm font-medium">Readout</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {book.result
                  ? `${book.result.executed.backend} · overlap ${pct(book.result.executed.overlap, 1)} · depth ${book.result.executed.depth} · ${book.result.executed.cnots} CNOTs`
                  : "Shot histogram of the variational state."}
              </p>
              <div className="mt-3 flex flex-col gap-3">
                {book.result?.executed.candidates.map((candidate) => (
                  <div key={candidate.bitstring + candidate.energy}>
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="font-mono text-sm">{namesFor(candidate.lots, symbols) || "Flat"}</p>
                      <p className="font-mono text-xs tabular-nums text-muted-foreground">
                        {candidate.feasible ? "fits" : "over"} · {pct(candidate.probability, 1)}
                      </p>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-foreground"
                        style={{ width: `${Math.min(100, candidate.probability * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
                {!book.result ? <p className="text-sm text-muted-foreground">No bitstrings yet.</p> : null}
              </div>
              {book.result ? (
                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3">
                  <Fact label="Penalty λ" value={book.result.problem.lambda.toFixed(3)} />
                  <Fact label="Condition" value={book.result.problem.condition.toFixed(1)} />
                  <Fact label="Shrinkage" value={book.result.problem.shrinkage.toFixed(2)} />
                  <Fact label="CRC" value={hex32(book.result.problem.crc)} />
                </dl>
              ) : null}
            </section>
          </div>

          <section className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-sm font-medium">Software bus</h2>
              <p className="font-mono text-xs text-muted-foreground">seq {book.seq}</p>
            </div>
            <ol className="mt-3 flex flex-col">
              {book.bus.map((frame) => (
                <li key={frame.seq} className="border-t border-border py-2">
                  <p className="font-mono text-xs text-muted-foreground tabular-nums">
                    {String(frame.seq).padStart(4, "0")} · {frame.time} UTC · {frame.channel} · {frame.crc}
                  </p>
                  <p className="mt-1 text-sm break-words">
                    {frame.event} · {frame.summary}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <details className="rounded-2xl border border-border bg-card p-4 text-sm">
            <summary className="cursor-pointer text-sm font-medium">How a run is built</summary>
            <div className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
              <p>
                The tape keeps a window of session prints. Covariance is Ledoit–Wolf shrunk. Expected return is mostly each name’s long-run drift, because a short window cannot support a raw average.
              </p>
              <p>
                Lot choices become a QUBO. Prices are scaled by cash so the budget penalty and the return terms share one unit; a bitstring fits in that encoding exactly when the dollar book fits the cash.
              </p>
              <p>
                QAOA is a layered cost-and-mixer circuit, optimized on the CVaR of the lowest quarter of the distribution, then sampled. Exact mode enumerates every combination.
              </p>
              <p>
                Guardrails can veto a stale link, a latched hold, a broken budget, a heavy single name, volatility, or cash after sells. Surviving orders are sells, then buys, each with a CRC.
              </p>
              <p>This is a paper book. It is not a brokerage and not advice.</p>
            </div>
          </details>
        </div>
      </main>
    </div>
  );
}

function namesFor(lots: number[], symbols: string[]): string {
  return lots
    .map((lot, index) => (lot ? symbols[index] : null))
    .filter((symbol): symbol is string => Boolean(symbol))
    .join(" ");
}

function Status({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs">
      <span className={cn("size-1.5 rounded-full", ok ? "bg-go" : "bg-destructive")} aria-hidden="true" />
      {label}
    </span>
  );
}

function Field({ label, value, children }: { label: string; value: string; children: ReactNode }) {
  return (
    <div className="mt-4">
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-mono text-sm tabular-nums">{value}</p>
      </div>
      {children}
    </div>
  );
}

function Segmented<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div
      className="mt-2 grid gap-1 rounded-md bg-muted p-1"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const on = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(option.value)}
            className={cn(
              "min-h-11 rounded-sm px-1 text-xs font-medium transition-[background-color,color] duration-150 sm:text-sm",
              on ? "bg-background text-foreground" : "text-muted-foreground",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function PhaseRail({
  phase,
  timings,
}: {
  phase: string;
  timings?: Record<PhaseName, number>;
}) {
  const order = PHASES.map((item) => item.id);
  const active = order.indexOf(phase as PhaseName);
  const settled = phase === "done";
  return (
    <ol className="grid grid-cols-5 gap-2">
      {PHASES.map((item, index) => {
        const done = settled || (active > index && phase !== "idle" && phase !== "error");
        const current = phase === item.id;
        return (
          <li key={item.id} className="min-w-0">
            <div className={cn("h-0.5 rounded-full", done || current ? "bg-primary" : "bg-border")} />
            <p className={cn("mt-2 truncate text-xs", current || done ? "text-foreground" : "text-muted-foreground")}>
              {item.label}
            </p>
            <p className="font-mono text-xs tabular-nums text-muted-foreground">
              {timings ? (timings[item.id] < 10 ? timings[item.id].toFixed(1) : timings[item.id].toFixed(0)) : current ? "…" : ""}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

function Meter({ gap, pass }: { gap: number; pass: boolean }) {
  const width = Math.max(2, Math.min(100, (gap / 12) * 100));
  return (
    <div className="mt-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-mono text-sm tabular-nums">{signedPctPoints(gap)}</p>
        <p className="text-xs text-muted-foreground">{pass ? "Inside the gate" : "Outside the gate"}</p>
      </div>
      <div className="relative mt-2 h-3">
        <div className="absolute inset-x-0 top-1 h-1.5 rounded-full bg-muted">
          <div className={cn("h-full rounded-full", pass ? "bg-go" : "bg-destructive")} style={{ width: `${width}%` }} />
        </div>
        <div className="absolute top-0 h-3 w-px bg-foreground" style={{ left: "25%" }} />
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="truncate font-mono text-sm tabular-nums">{value}</dd>
    </div>
  );
}

function Spark({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const width = 112;
  const height = 32;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const d = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * width;
      const y = height - 2 - ((value - min) / span) * (height - 4);
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-8 w-full text-foreground" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
