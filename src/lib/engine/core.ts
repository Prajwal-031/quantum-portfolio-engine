export type Backend = "qaoa" | "vqe" | "exact" | "auto";

export type Limits = {
  maxWeight: number;
  maxVol: number;
  minCash: number;
  slippageBps: number;
  minNotional: number;
};

export type PhaseName = "ingest" | "encode" | "solve" | "interlock" | "benchmark";

export type Qubo = {
  id: string;
  symbols: string[];
  costs: number[];
  budget: number;
  risk: number;
  matrix: number[][];
  linearH: number[];
  quadraticJ: number[][];
  lambda: number;
  offset: number;
  condition: number;
  crc: number;
};

export type Candidate = {
  bitstring: string;
  energy: number;
  probability: number;
  feasible: boolean;
  lots: number[];
};

export type Allocation = {
  backend: string;
  candidates: Candidate[];
  cvarEnergy: number;
  expectation: number;
  depth: number;
  cnots: number;
  shots: number;
  fallback: boolean;
  fallbackReason: string | null;
  overlap: number;
  bestEnergy: number;
};

export type Order = {
  id: string;
  side: "BUY" | "SELL";
  symbol: string;
  lots: number;
  ref: number;
  limit: number;
  slippageBps: number;
  crc: number;
};

export type WeightRow = {
  symbol: string;
  weight: number;
  lots: number;
  price: number;
};

export type Verdict = {
  passed: boolean;
  vetoes: string[];
  orders: Order[];
  previewOrders: Order[];
  targetNotional: number;
  volatility: number;
  weights: WeightRow[];
  endingCash: number;
  releasedCash: number;
  requiredCash: number;
};

export type BenchmarkRow = {
  id: string;
  label: string;
  energy: number;
  gapPct: number;
  feasible: boolean;
  latencyMs: number;
  detail: string;
};

export type Benchmark = {
  rows: BenchmarkRow[];
  parityPassed: boolean;
  qaoaGapPct: number;
  threshold: number;
};

export type ProblemView = {
  id: string;
  crc: number;
  lambda: number;
  offset: number;
  condition: number;
  qubits: number;
  shrinkage: number;
  mu: { symbol: string; mu: number }[];
};

export type EngineEvent = {
  channel: "telemetry" | "orders";
  event: string;
  summary: string;
};

export type RunInput = {
  symbols: string[];
  history: Record<string, number[]>;
  holdings: Record<string, number>;
  budgetUsd: number;
  riskAversion: number;
  backend: Backend;
  layers: number;
  shots: number;
  feedHealthy: boolean;
  estop: boolean;
  limits: Limits;
  requireParity: boolean;
  priors?: number[];
};

export type RunResult = {
  problem: ProblemView;
  executed: Allocation;
  verdict: Verdict;
  benchmark: Benchmark;
  events: EngineEvent[];
  timings: Record<PhaseName, number>;
};

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function crc32String(value: string): number {
  return crc32(new TextEncoder().encode(value));
}

export function hex32(value: number): string {
  return (value >>> 0).toString(16).padStart(8, "0");
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function eigenvaluesSymmetric(input: number[][]): number[] {
  const n = input.length;
  const a = input.map((row) => row.slice());
  for (let sweep = 0; sweep < 40; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) off += a[p][q] * a[p][q];
    }
    if (off < 1e-20) break;
    for (let p = 0; p < n - 1; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p][q];
        if (Math.abs(apq) < 1e-15) continue;
        const app = a[p][p];
        const aqq = a[q][q];
        let t: number;
        if (Math.abs(aqq - app) < 1e-18 * (Math.abs(app) + Math.abs(aqq) + 1)) {
          t = apq >= 0 ? 1 : -1;
        } else {
          const tau = (aqq - app) / (2 * apq);
          t = Math.sign(tau) / (Math.abs(tau) + Math.sqrt(1 + tau * tau));
        }
        const c = 1 / Math.sqrt(1 + t * t);
        const s = t * c;
        a[p][p] = app - t * apq;
        a[q][q] = aqq + t * apq;
        a[p][q] = 0;
        a[q][p] = 0;
        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue;
          const akp = a[k][p];
          const akq = a[k][q];
          const nkp = c * akp - s * akq;
          const nkq = s * akp + c * akq;
          a[k][p] = nkp;
          a[p][k] = nkp;
          a[k][q] = nkq;
          a[q][k] = nkq;
        }
      }
    }
  }
  return a.map((row, i) => row[i]);
}

export function logReturnMatrix(history: Record<string, number[]>, symbols: string[]): number[][] {
  const minLen = Math.min(...symbols.map((symbol) => history[symbol]?.length ?? 0));
  if (!Number.isFinite(minLen) || minLen < 3) {
    throw new Error("Need at least three session prints before the covariance will settle.");
  }
  const columns = symbols.map((symbol) => history[symbol].slice(-minLen));
  const rows: number[][] = [];
  for (let t = 0; t < minLen - 1; t++) {
    const row: number[] = [];
    for (let i = 0; i < symbols.length; i++) {
      const prev = columns[i][t];
      const curr = columns[i][t + 1];
      if (!(prev > 0) || !(curr > 0)) throw new Error("A session print was not a positive price.");
      row.push(Math.log(curr / prev));
    }
    rows.push(row);
  }
  return rows;
}

export function ledoitWolf(returns: number[][], annualization = 252): {
  mu: number[];
  sigma: number[][];
  shrinkage: number;
} {
  const samples = returns.length;
  const n = returns[0]?.length ?? 0;
  if (samples < 2 || n < 1) throw new Error("Not enough returns to estimate a covariance.");
  const mean = Array(n).fill(0);
  for (const row of returns) for (let i = 0; i < n; i++) mean[i] += row[i];
  for (let i = 0; i < n; i++) mean[i] /= samples;

  const centered = returns.map((row) => row.map((value, i) => value - mean[i]));
  const sample = Array.from({ length: n }, () => Array(n).fill(0));
  const denom = Math.max(samples - 1, 1);
  for (const row of centered) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) sample[i][j] += (row[i] * row[j]) / denom;
    }
  }

  let trace = 0;
  for (let i = 0; i < n; i++) trace += sample[i][i];
  const muBar = trace / n;

  const y = centered.map((row) => row.map((value) => value * value));
  const yy = Array.from({ length: n }, () => Array(n).fill(0));
  for (const row of y) {
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) yy[i][j] += row[i] * row[j];
  }
  let phi = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) phi += yy[i][j] / samples - sample[i][j] ** 2;
  }
  let gamma = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const target = i === j ? muBar : 0;
      const diff = sample[i][j] - target;
      gamma += diff * diff;
    }
  }
  const kappa = phi / Math.max(gamma, 1e-12);
  const shrinkage = Math.min(1, Math.max(0.05, kappa / Math.max(samples, 1)));

  const sigma = Array.from({ length: n }, () => Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const target = i === j ? muBar : 0;
      sigma[i][j] = ((1 - shrinkage) * sample[i][j] + shrinkage * target) * annualization;
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const avg = 0.5 * (sigma[i][j] + sigma[j][i]);
      sigma[i][j] = avg;
      sigma[j][i] = avg;
    }
  }
  return {
    mu: mean.map((value) => value * annualization),
    sigma,
    shrinkage,
  };
}

function tuneLambda(mu: number[], sigma: number[][], risk: number, alpha: number): number {
  let peak = 1e-3;
  for (let i = 0; i < mu.length; i++) {
    let row = 0;
    for (let j = 0; j < sigma.length; j++) row += Math.abs(sigma[i][j]);
    peak = Math.max(peak, Math.abs(mu[i]) + risk * row);
  }
  return alpha * peak;
}

export function encodeQubo(input: {
  id: string;
  symbols: string[];
  mu: number[];
  sigma: number[][];
  costs: number[];
  budget: number;
  risk: number;
}): Qubo {
  const n = input.symbols.length;
  if (input.mu.length !== n || input.costs.length !== n || input.sigma.length !== n) {
    throw new Error("The book, the returns, and the covariance are different lengths.");
  }
  const lambda = tuneLambda(input.mu, input.sigma, input.risk, 2);
  const matrix = Array.from({ length: n }, () => Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    matrix[i][i] =
      input.risk * input.sigma[i][i] -
      input.mu[i] +
      lambda * (input.costs[i] ** 2 - 2 * input.budget * input.costs[i]);
    for (let j = i + 1; j < n; j++) {
      matrix[i][j] = 2 * input.risk * input.sigma[i][j] + 2 * lambda * input.costs[i] * input.costs[j];
    }
  }

  const linearH = Array(n).fill(0);
  const quadraticJ = Array.from({ length: n }, () => Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    let coupling = 0;
    for (let j = 0; j < n; j++) if (j !== i) coupling += matrix[Math.min(i, j)][Math.max(i, j)];
    linearH[i] = -0.5 * matrix[i][i] - 0.25 * coupling;
    for (let j = i + 1; j < n; j++) quadraticJ[i][j] = 0.25 * matrix[i][j];
  }
  let diag = 0;
  let upper = 0;
  for (let i = 0; i < n; i++) {
    diag += matrix[i][i];
    for (let j = i + 1; j < n; j++) upper += matrix[i][j];
  }
  const offset = 0.5 * diag + 0.25 * upper + lambda * input.budget ** 2;
  const shifted = input.sigma.map((row, i) => row.map((value, j) => value + (i === j ? 1e-9 : 0)));
  const values = eigenvaluesSymmetric(shifted);
  const maxEig = Math.max(...values);
  const minEig = Math.min(...values);
  const condition = maxEig / Math.max(minEig, 1e-12);
  if (condition > 1e6) {
    throw new Error("The covariance is too ill-conditioned to encode. Wait for a longer tape.");
  }
  const crc = crc32String(`${input.id}:${input.symbols.join(",")}:${offset.toFixed(10)}`);
  return {
    id: input.id,
    symbols: input.symbols,
    costs: input.costs,
    budget: input.budget,
    risk: input.risk,
    matrix,
    linearH,
    quadraticJ,
    lambda,
    offset,
    condition,
    crc,
  };
}

export function quboEnergy(problem: Qubo, x: number[]): number {
  const q = problem.matrix;
  let energy = problem.lambda * problem.budget * problem.budget;
  for (let i = 0; i < x.length; i++) {
    energy += q[i][i] * x[i] * x[i];
    for (let j = i + 1; j < x.length; j++) energy += q[i][j] * x[i] * x[j];
  }
  return energy;
}

export function isingEnergy(problem: Qubo, x: number[]): number {
  const z = x.map((bit) => 1 - 2 * bit);
  let energy = problem.offset;
  for (let i = 0; i < z.length; i++) energy += problem.linearH[i] * z[i];
  for (let i = 0; i < z.length; i++) {
    for (let j = i + 1; j < z.length; j++) energy += problem.quadraticJ[i][j] * z[i] * z[j];
  }
  return energy;
}

function bitsOf(index: number, n: number): number[] {
  const bits: number[] = [];
  for (let i = 0; i < n; i++) bits.push((index >> (n - 1 - i)) & 1);
  return bits;
}

function bitstring(bits: number[]): string {
  return bits.join("");
}

function fits(problem: Qubo, bits: number[]): boolean {
  let spent = 0;
  for (let i = 0; i < bits.length; i++) spent += problem.costs[i] * bits[i];
  return spent <= problem.budget + 1e-6;
}

function isingDiagonal(problem: Qubo): Float64Array {
  const n = problem.linearH.length;
  const total = 1 << n;
  const out = new Float64Array(total);
  for (let index = 0; index < total; index++) {
    const bits = bitsOf(index, n);
    out[index] = isingEnergy(problem, bits);
  }
  return out;
}

export function solveExact(problem: Qubo): { bits: number[]; energy: number; index: number; ms: number } {
  const started = performance.now();
  const n = problem.linearH.length;
  const total = 1 << n;
  let bestEnergy = Infinity;
  let bestIndex = 0;
  const x = Array(n).fill(0);
  for (let index = 0; index < total; index++) {
    for (let i = 0; i < n; i++) x[i] = (index >> (n - 1 - i)) & 1;
    const energy = quboEnergy(problem, x);
    if (energy < bestEnergy) {
      bestEnergy = energy;
      bestIndex = index;
    }
  }
  return { bits: bitsOf(bestIndex, n), energy: bestEnergy, index: bestIndex, ms: performance.now() - started };
}

function projectContinuous(x: number[], costs: number[], budget: number): number[] {
  const next = x.map((value) => Math.min(1, Math.max(0, value)));
  let spent = 0;
  for (let i = 0; i < next.length; i++) spent += costs[i] * next[i];
  if (spent > budget && spent > 0) {
    const scale = budget / spent;
    for (let i = 0; i < next.length; i++) next[i] *= scale;
  }
  return next;
}

export function solveContinuous(problem: Qubo): { x: number[]; energy: number; ms: number } {
  const started = performance.now();
  const n = problem.linearH.length;
  const loss = (x: number[]) => quboEnergy(problem, x);
  const polish = (start: number[]) => {
    let x = projectContinuous(start, problem.costs, problem.budget);
    let step = 0.35;
    for (let iter = 0; iter < 70; iter++) {
      const base = loss(x);
      const trial = x.slice();
      for (let i = 0; i < n; i++) {
        const bumped = x.slice();
        bumped[i] += 1e-4;
        const projected = projectContinuous(bumped, problem.costs, problem.budget);
        trial[i] = x[i] - step * ((loss(projected) - base) / 1e-4);
      }
      const candidate = projectContinuous(trial, problem.costs, problem.budget);
      if (loss(candidate) <= base) x = candidate;
      else step *= 0.6;
    }
    return x;
  };
  const greedy = Array(n).fill(0);
  const order = [...Array(n).keys()].sort((a, b) => problem.matrix[a][a] - problem.matrix[b][b]);
  let spent = 0;
  for (const index of order) {
    if (spent + problem.costs[index] <= problem.budget) {
      greedy[index] = 1;
      spent += problem.costs[index];
    }
  }
  const fromGreedy = polish(greedy);
  const fromHalf = polish(Array(n).fill(0.5));
  const x = loss(fromGreedy) <= loss(fromHalf) ? fromGreedy : fromHalf;
  return { x, energy: loss(x), ms: performance.now() - started };
}

function circuitMetrics(problem: Qubo, layers: number): { depth: number; cnots: number } {
  const n = problem.linearH.length;
  let edges = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) if (Math.abs(problem.quadraticJ[i][j]) >= 1e-6) edges++;
  }
  return {
    cnots: 2 * edges * layers,
    depth: layers * (2 + 2 * Math.max(Math.floor(edges / Math.max(n, 1)), 1)),
  };
}

function applyMixer(
  re: Float64Array,
  im: Float64Array,
  n: number,
  beta: number,
  scratchRe: Float64Array,
  scratchIm: Float64Array,
) {
  const c = Math.cos(beta);
  const s = Math.sin(beta);
  const total = re.length;
  let srcRe = re;
  let srcIm = im;
  let dstRe = scratchRe;
  let dstIm = scratchIm;
  for (let q = 0; q < n; q++) {
    const stride = 1 << (n - 1 - q);
    for (let base = 0; base < total; base += stride << 1) {
      for (let k = 0; k < stride; k++) {
        const i0 = base + k;
        const i1 = i0 + stride;
        const r0 = srcRe[i0];
        const m0 = srcIm[i0];
        const r1 = srcRe[i1];
        const m1 = srcIm[i1];
        dstRe[i0] = c * r0 + s * m1;
        dstIm[i0] = c * m0 - s * r1;
        dstRe[i1] = s * m0 + c * r1;
        dstIm[i1] = -s * r0 + c * m1;
      }
    }
    const swapRe = srcRe;
    srcRe = dstRe;
    dstRe = swapRe;
    const swapIm = srcIm;
    srcIm = dstIm;
    dstIm = swapIm;
  }
  if (srcRe !== re) {
    re.set(srcRe);
    im.set(srcIm);
  }
}

type StateScratch = {
  re: Float64Array;
  im: Float64Array;
  scratchRe: Float64Array;
  scratchIm: Float64Array;
  probs: Float64Array;
};

function prepareState(
  params: number[],
  layers: number,
  costs: Float64Array,
  n: number,
  scratch: StateScratch,
) {
  const total = costs.length;
  const amp = 1 / Math.sqrt(total);
  scratch.re.fill(amp);
  scratch.im.fill(0);
  for (let layer = 0; layer < layers; layer++) {
    const gamma = params[layer];
    for (let index = 0; index < total; index++) {
      const angle = -gamma * costs[index];
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      const r = scratch.re[index];
      const m = scratch.im[index];
      scratch.re[index] = c * r - s * m;
      scratch.im[index] = s * r + c * m;
    }
    applyMixer(scratch.re, scratch.im, n, params[layers + layer], scratch.scratchRe, scratch.scratchIm);
  }
  let sum = 0;
  for (let index = 0; index < total; index++) {
    const p = scratch.re[index] ** 2 + scratch.im[index] ** 2;
    scratch.probs[index] = p;
    sum += p;
  }
  if (sum > 0) for (let index = 0; index < total; index++) scratch.probs[index] /= sum;
}

function expectation(probs: Float64Array, costs: Float64Array): number {
  let value = 0;
  for (let i = 0; i < probs.length; i++) value += probs[i] * costs[i];
  return value;
}

function cvarOf(probs: Float64Array, costs: Float64Array, alpha: number): number {
  const order = [...probs.keys()].sort((a, b) => costs[a] - costs[b]);
  let mass = 0;
  let energy = 0;
  for (const index of order) {
    const take = Math.min(probs[index], alpha - mass);
    if (take <= 0) break;
    energy += take * costs[index];
    mass += take;
    if (mass >= alpha - 1e-12) break;
  }
  return mass > 0 ? energy / mass : 0;
}

function nelderMead(fn: (x: number[]) => number, start: number[], maxIter: number): number[] {
  const n = start.length;
  const simplex = [start.slice()];
  for (let i = 0; i < n; i++) {
    const point = start.slice();
    point[i] += 0.18;
    simplex.push(point);
  }
  const scores = simplex.map((point) => fn(point));
  for (let iter = 0; iter < maxIter; iter++) {
    const order = scores.map((score, index) => ({ score, index })).sort((a, b) => a.score - b.score);
    const best = order[0].index;
    const worst = order[n].index;
    const second = order[n - 1].index;
    const centroid = Array(n).fill(0);
    for (let k = 0; k < n; k++) {
      const point = simplex[order[k].index];
      for (let d = 0; d < n; d++) centroid[d] += point[d] / n;
    }
    const reflected = centroid.map((value, d) => value + (value - simplex[worst][d]));
    const reflectedScore = fn(reflected);
    if (reflectedScore < scores[best]) {
      const expanded = centroid.map((value, d) => value + 2 * (reflected[d] - value));
      const expandedScore = fn(expanded);
      if (expandedScore < reflectedScore) {
        simplex[worst] = expanded;
        scores[worst] = expandedScore;
      } else {
        simplex[worst] = reflected;
        scores[worst] = reflectedScore;
      }
    } else if (reflectedScore < scores[second]) {
      simplex[worst] = reflected;
      scores[worst] = reflectedScore;
    } else {
      const contracted = centroid.map((value, d) => value + 0.5 * (simplex[worst][d] - value));
      const contractedScore = fn(contracted);
      if (contractedScore < scores[worst]) {
        simplex[worst] = contracted;
        scores[worst] = contractedScore;
      } else {
        for (let k = 0; k < simplex.length; k++) {
          if (k === best) continue;
          simplex[k] = simplex[best].map((value, d) => value + 0.5 * (simplex[k][d] - value));
          scores[k] = fn(simplex[k]);
        }
      }
    }
  }
  let best = 0;
  for (let i = 1; i < scores.length; i++) if (scores[i] < scores[best]) best = i;
  return simplex[best];
}

function schedule(layers: number, shift: number): number[] {
  const params: number[] = [];
  for (let i = 0; i < layers; i++) {
    const t = layers === 1 ? 0.5 : i / (layers - 1);
    params.push(0.25 + t * 0.7 + 0.12 * Math.sin(shift + i));
  }
  for (let i = 0; i < layers; i++) {
    const t = layers === 1 ? 0.5 : i / (layers - 1);
    params.push(0.7 - t * 0.4 + 0.1 * Math.cos(shift * 1.3 + i));
  }
  return params;
}

function sampleIndex(cdf: Float64Array, u: number): number {
  let lo = 0;
  let hi = cdf.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cdf[mid] < u) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export function solveQaoa(
  problem: Qubo,
  options: { layers: number; shots: number; seed: number; mode: "cvar" | "expectation" },
): Allocation {
  const n = problem.linearH.length;
  if (n > 12) return solveAnneal(problem, "Qubit cap exceeded");
  const costs = isingDiagonal(problem);
  const total = costs.length;
  const scratch: StateScratch = {
    re: new Float64Array(total),
    im: new Float64Array(total),
    scratchRe: new Float64Array(total),
    scratchIm: new Float64Array(total),
    probs: new Float64Array(total),
  };
  const objective = (params: number[]) => {
    prepareState(params, options.layers, costs, n, scratch);
    return options.mode === "expectation" ? expectation(scratch.probs, costs) : cvarOf(scratch.probs, costs, 0.25);
  };
  const restarts = n <= 6 ? 4 : 2;
  const iterations = n <= 6 ? 36 : 24;
  let bestParams = schedule(options.layers, 0);
  let bestScore = objective(bestParams);
  for (let restart = 1; restart < restarts; restart++) {
    const params = nelderMead(objective, schedule(options.layers, restart), iterations);
    const score = objective(params);
    if (score < bestScore) {
      bestScore = score;
      bestParams = params;
    }
  }
  prepareState(bestParams, options.layers, costs, n, scratch);
  const probs = scratch.probs.slice();
  const expect = expectation(probs, costs);
  const rng = mulberry32(options.seed);
  const cdf = new Float64Array(total);
  let acc = 0;
  for (let i = 0; i < total; i++) {
    acc += probs[i];
    cdf[i] = acc;
  }
  const counts = new Map<number, number>();
  for (let shot = 0; shot < options.shots; shot++) {
    const index = sampleIndex(cdf, rng() * acc);
    counts.set(index, (counts.get(index) ?? 0) + 1);
  }
  const ranked = [...counts.entries()].sort((a, b) => costs[a[0]] - costs[b[0]] || b[1] - a[1]);
  const candidates: Candidate[] = ranked.slice(0, 8).map(([index, count]) => {
    const lots = bitsOf(index, n);
    return {
      bitstring: bitstring(lots),
      energy: costs[index],
      probability: count / options.shots,
      feasible: fits(problem, lots),
      lots,
    };
  });
  const metrics = circuitMetrics(problem, options.layers);
  let ground = 0;
  for (let index = 1; index < total; index++) if (costs[index] < costs[ground]) ground = index;
  const overlap = probs[ground] ?? 0;
  const bestEnergy = candidates.length ? Math.min(...candidates.map((candidate) => candidate.energy)) : Number.POSITIVE_INFINITY;
  return {
    backend: options.mode === "cvar" ? "qaoa" : "vqe",
    candidates,
    cvarEnergy: cvarOf(probs, costs, 0.25),
    expectation: expect,
    depth: metrics.depth,
    cnots: metrics.cnots,
    shots: options.shots,
    fallback: false,
    fallbackReason: null,
    overlap,
    bestEnergy,
  };
}

export function solveAnneal(problem: Qubo, reason: string): Allocation {
  const n = problem.linearH.length;
  const rng = mulberry32(42);
  let current = Array(n).fill(0);
  let currentEnergy = quboEnergy(problem, current);
  let best = current.slice();
  let bestEnergy = currentEnergy;
  for (let step = 0; step < 600; step++) {
    const temp = Math.max(0.05, 5 * 0.99 ** step);
    const flip = Math.floor(rng() * n);
    const candidate = current.slice();
    candidate[flip] = 1 - candidate[flip];
    const energy = quboEnergy(problem, candidate);
    if (energy < currentEnergy || rng() < Math.exp((currentEnergy - energy) / temp)) {
      current = candidate;
      currentEnergy = energy;
      if (energy < bestEnergy) {
        best = candidate.slice();
        bestEnergy = energy;
      }
    }
  }
  const lots = best.map((value) => (value >= 0.5 ? 1 : 0));
  return {
    backend: "classical_sa_fallback",
    candidates: [
      {
        bitstring: bitstring(lots),
        energy: bestEnergy,
        probability: 1,
        feasible: fits(problem, lots),
        lots,
      },
    ],
    cvarEnergy: bestEnergy,
    expectation: bestEnergy,
    depth: 0,
    cnots: 0,
    shots: 0,
    fallback: true,
    fallbackReason: reason,
    overlap: 0,
    bestEnergy,
  };
}

function allocationFromExact(problem: Qubo, exact: ReturnType<typeof solveExact>): Allocation {
  const n = problem.linearH.length;
  const total = 1 << n;
  const ranked: { index: number; energy: number }[] = [];
  const x = Array(n).fill(0);
  for (let index = 0; index < total; index++) {
    for (let i = 0; i < n; i++) x[i] = (index >> (n - 1 - i)) & 1;
    ranked.push({ index, energy: quboEnergy(problem, x) });
  }
  ranked.sort((a, b) => a.energy - b.energy);
  const candidates = ranked.slice(0, 8).map((row, rank) => {
    const lots = bitsOf(row.index, n);
    return {
      bitstring: bitstring(lots),
      energy: row.energy,
      probability: rank === 0 ? 1 : 0,
      feasible: fits(problem, lots),
      lots,
    };
  });
  return {
    backend: "exact_miqp",
    candidates,
    cvarEnergy: exact.energy,
    expectation: exact.energy,
    depth: 0,
    cnots: 0,
    shots: 0,
    fallback: false,
    fallbackReason: null,
    overlap: 1,
    bestEnergy: exact.energy,
  };
}

function round4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

function round6(value: number): string {
  return value.toFixed(6);
}

export function reconcile(input: {
  allocation: Allocation;
  symbols: string[];
  prices: number[];
  holdings: Record<string, number>;
  cash: number;
  sigma: number[][];
  limits: Limits;
  estop: boolean;
  feedHealthy: boolean;
}): Verdict {
  const vetoes: string[] = [];
  if (input.estop) vetoes.push("E_STOP_LATCHED");
  if (!input.feedHealthy) vetoes.push("STALE_MARKET_FEED_TTL");
  const feasible = input.allocation.candidates.filter((candidate) => candidate.feasible);
  if (!feasible.length) {
    vetoes.push("NO_BUDGET_FEASIBLE_BITSTRING");
    return {
      passed: false,
      vetoes,
      orders: [],
      previewOrders: [],
      targetNotional: 0,
      volatility: 0,
      weights: [],
      endingCash: input.cash,
      releasedCash: 0,
      requiredCash: 0,
    };
  }
  const best = feasible.reduce((winner, candidate) => (candidate.energy < winner.energy ? candidate : winner));
  const weights: WeightRow[] = input.symbols.map((symbol, index) => ({
    symbol,
    lots: best.lots[index] ?? 0,
    price: input.prices[index],
    weight: 0,
  }));
  const targetNotional = weights.reduce((sum, row) => sum + row.lots * row.price, 0);
  if (targetNotional > input.cash + 1e-6) {
    vetoes.push(`BUDGET_CAP_EXCEEDED:${targetNotional.toFixed(2)}>${input.cash.toFixed(2)}`);
  }
  let volatility = 0;
  if (targetNotional > 0) {
    for (const row of weights) row.weight = (row.lots * row.price) / targetNotional;
    const w = weights.map((row) => row.weight);
    let quad = 0;
    for (let i = 0; i < w.length; i++) {
      for (let j = 0; j < w.length; j++) quad += w[i] * input.sigma[i][j] * w[j];
    }
    volatility = Math.sqrt(Math.max(quad, 0));
    const maxWeight = Math.max(...w);
    if (maxWeight > input.limits.maxWeight + 1e-6) vetoes.push("CONCENTRATION_LIMIT_BREACHED");
    if (volatility > input.limits.maxVol) {
      vetoes.push(`VOLATILITY_CAP_BREACHED:${volatility.toFixed(4)}>${input.limits.maxVol.toFixed(4)}`);
    }
  }

  const slip = input.limits.slippageBps / 10_000;
  const sells: Order[] = [];
  const buys: Order[] = [];
  for (const row of weights) {
    const current = input.holdings[row.symbol] ?? 0;
    const delta = row.lots - current;
    if (Math.abs(delta) * row.price < input.limits.minNotional) continue;
    const side = delta < 0 ? "SELL" : "BUY";
    const lots = Math.abs(delta);
    const limit = round4(row.price * (delta < 0 ? 1 - slip : 1 + slip));
    const id = `ORD-${hex32(crc32String(`${input.allocation.backend}:${side}:${row.symbol}:${lots}`)).slice(0, 8).toUpperCase()}`;
    const crc = crc32String(`${id}:${side}:${row.symbol}:${lots}:${round6(limit)}`);
    const order: Order = {
      id,
      side,
      symbol: row.symbol,
      lots,
      ref: row.price,
      limit,
      slippageBps: input.limits.slippageBps,
      crc,
    };
    if (side === "SELL") sells.push(order);
    else buys.push(order);
  }
  sells.sort((a, b) => a.symbol.localeCompare(b.symbol));
  buys.sort((a, b) => a.symbol.localeCompare(b.symbol));
  const releasedCash = sells.reduce((sum, order) => sum + order.lots * order.ref, 0);
  const requiredCash = buys.reduce((sum, order) => sum + order.lots * order.ref, 0);
  const endingCash = input.cash + releasedCash - requiredCash;
  if (endingCash < input.limits.minCash - 1e-6) vetoes.push("INSUFFICIENT_CASH_RESERVE");
  const previewOrders = [...sells, ...buys];
  const passed = vetoes.length === 0;
  return {
    passed,
    vetoes,
    orders: passed ? previewOrders : [],
    previewOrders,
    targetNotional,
    volatility,
    weights,
    endingCash,
    releasedCash,
    requiredCash,
  };
}

const GAP_THRESHOLD = 3;

function gapPct(energy: number, exact: number): number {
  return ((energy - exact) / Math.max(Math.abs(exact), 1e-9)) * 100;
}

export function benchmarkProblem(
  problem: Qubo,
  layers: number,
  shots: number,
  reuseQaoa?: { allocation: Allocation; latencyMs: number } | null,
): { benchmark: Benchmark; qaoa: Allocation; exact: ReturnType<typeof solveExact> } {
  const exact = solveExact(problem);
  const continuous = solveContinuous(problem);
  let qaoa: Allocation;
  let qaoaMs: number;
  if (reuseQaoa) {
    qaoa = reuseQaoa.allocation;
    qaoaMs = reuseQaoa.latencyMs;
  } else {
    const started = performance.now();
    qaoa = solveQaoa(problem, { layers, shots, seed: 42, mode: "cvar" });
    qaoaMs = performance.now() - started;
  }
  const bestQ = qaoa.candidates.reduce((best, candidate) => (candidate.energy < best.energy ? candidate : best));
  const qGap = Math.max(0, gapPct(bestQ.energy, exact.energy));
  const cGap = gapPct(continuous.energy, exact.energy);
  const rows: BenchmarkRow[] = [
    {
      id: "exact_miqp",
      label: "Exact",
      energy: exact.energy,
      gapPct: 0,
      feasible: fits(problem, exact.bits),
      latencyMs: exact.ms,
      detail: "All 2ⁿ lot combinations",
    },
    {
      id: "continuous",
      label: "Continuous",
      energy: continuous.energy,
      gapPct: cGap,
      feasible: true,
      latencyMs: continuous.ms,
      detail: "Fractional relaxation",
    },
    {
      id: "qaoa_hybrid",
      label: qaoa.fallback ? "Annealing" : "QAOA",
      energy: bestQ.energy,
      gapPct: qGap,
      feasible: bestQ.feasible,
      latencyMs: qaoaMs,
      detail: qaoa.fallback ? (qaoa.fallbackReason ?? "Fallback") : `p=${layers} · ${shots} shots · CVaR 25%`,
    },
  ];
  return {
    exact,
    qaoa,
    benchmark: {
      rows,
      parityPassed: qGap < GAP_THRESHOLD && bestQ.feasible && !qaoa.fallback,
      qaoaGapPct: qGap,
      threshold: GAP_THRESHOLD,
    },
  };
}

function chooseBackend(requested: Backend, n: number): "qaoa" | "vqe" | "exact" | "anneal" {
  if (requested === "auto") {
    if (n <= 3) return "exact";
    if (n > 12) return "anneal";
    return "qaoa";
  }
  if (requested === "exact") return "exact";
  if (requested === "vqe") return n > 12 ? "anneal" : "vqe";
  return n > 12 ? "anneal" : "qaoa";
}

async function phase(name: PhaseName, onPhase?: (phase: PhaseName) => void) {
  onPhase?.(name);
  await new Promise((resolve) => setTimeout(resolve, 16));
}

export async function runPipeline(input: RunInput, onPhase?: (phase: PhaseName) => void): Promise<RunResult> {
  const timings = { ingest: 0, encode: 0, solve: 0, interlock: 0, benchmark: 0 };
  const events: EngineEvent[] = [];
  await phase("ingest", onPhase);
  const startedIngest = performance.now();
  const returns = logReturnMatrix(input.history, input.symbols);
  const estimated = ledoitWolf(returns);
  const mu = input.priors && input.priors.length === estimated.mu.length
    ? estimated.mu.map((value, index) => 0.15 * value + 0.85 * input.priors![index])
    : estimated.mu;
  const prices = input.symbols.map((symbol) => {
    const price = input.history[symbol]?.at(-1);
    if (!(price && price > 0)) throw new Error(`No price for ${symbol}.`);
    return price;
  });
  timings.ingest = performance.now() - startedIngest;
  events.push({
    channel: "telemetry",
    event: "market_snapshot",
    summary: `Ledoit–Wolf κ ${estimated.shrinkage.toFixed(2)} · ${input.symbols.length} names`,
  });

  await phase("encode", onPhase);
  const startedEncode = performance.now();
  if (!(input.budgetUsd > 0)) throw new Error("Cash has to be above zero.");
  const scale = input.budgetUsd;
  const raw = `${input.symbols.join(",")}:${input.riskAversion.toFixed(3)}:${input.budgetUsd.toFixed(2)}:${prices.map((p) => p.toFixed(4)).join(",")}`;
  const problem = encodeQubo({
    id: `PROB-${hex32(crc32String(raw)).slice(0, 8).toUpperCase()}`,
    symbols: input.symbols,
    mu,
    sigma: estimated.sigma,
    costs: prices.map((price) => price / scale),
    budget: 1,
    risk: input.riskAversion,
  });
  timings.encode = performance.now() - startedEncode;
  events.push({
    channel: "telemetry",
    event: "qubo_encoded",
    summary: `${problem.id} · λ ${problem.lambda.toFixed(3)} · cond ${problem.condition.toFixed(1)} · crc ${hex32(problem.crc)}`,
  });

  await phase("solve", onPhase);
  const startedSolve = performance.now();
  const chosen = chooseBackend(input.backend, input.symbols.length);
  let executed: Allocation;
  let reuseQaoa: { allocation: Allocation; latencyMs: number } | null = null;
  if (chosen === "exact") {
    executed = allocationFromExact(problem, solveExact(problem));
  } else if (chosen === "anneal") {
    executed = solveAnneal(problem, "Qubit cap exceeded");
  } else {
    const solveStarted = performance.now();
    executed = solveQaoa(problem, {
      layers: input.layers,
      shots: input.shots,
      seed: 42,
      mode: chosen === "vqe" ? "expectation" : "cvar",
    });
    if (chosen === "qaoa") reuseQaoa = { allocation: executed, latencyMs: performance.now() - solveStarted };
  }
  timings.solve = performance.now() - startedSolve;
  events.push({
    channel: "telemetry",
    event: "solver_result",
    summary: `${executed.backend} · overlap ${(executed.overlap * 100).toFixed(1)}% · energy ${executed.bestEnergy.toFixed(4)}`,
  });

  await phase("benchmark", onPhase);
  const startedBench = performance.now();
  const bench = benchmarkProblem(problem, input.layers, input.shots, reuseQaoa);
  if (chosen === "exact") executed = allocationFromExact(problem, bench.exact);
  timings.benchmark = performance.now() - startedBench;
  events.push({
    channel: "telemetry",
    event: "benchmark_diff",
    summary: `parity ${bench.benchmark.parityPassed ? "pass" : "fail"} · QAOA gap ${bench.benchmark.qaoaGapPct.toFixed(2)}%`,
  });

  await phase("interlock", onPhase);
  const startedLock = performance.now();
  const verdict = reconcile({
    allocation: executed,
    symbols: input.symbols,
    prices,
    holdings: input.holdings,
    cash: input.budgetUsd,
    sigma: estimated.sigma,
    limits: input.limits,
    estop: input.estop,
    feedHealthy: input.feedHealthy,
  });
  if (input.requireParity && !bench.benchmark.parityPassed) {
    verdict.vetoes = [...verdict.vetoes, "PARITY_GATE_FAILED"];
    verdict.orders = [];
    verdict.passed = false;
  }
  timings.interlock = performance.now() - startedLock;
  events.push({
    channel: "orders",
    event: "interlock_decision",
    summary: verdict.passed
      ? `released ${verdict.orders.length} orders · notional ${verdict.targetNotional.toFixed(0)}`
      : `veto ${verdict.vetoes[0] ?? "blocked"}`,
  });

  return {
    problem: {
      id: problem.id,
      crc: problem.crc,
      lambda: problem.lambda,
      offset: problem.offset,
      condition: problem.condition,
      qubits: input.symbols.length,
      shrinkage: estimated.shrinkage,
      mu: input.symbols.map((symbol, index) => ({ symbol, mu: estimated.mu[index] })),
    },
    executed,
    verdict,
    benchmark: bench.benchmark,
    events,
    timings,
  };
}
