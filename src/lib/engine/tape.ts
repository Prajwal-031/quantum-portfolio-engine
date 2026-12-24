export type AssetSpec = {
  symbol: string;
  name: string;
  start: number;
  drift: number;
  vol: number;
};

export const UNIVERSE: AssetSpec[] = [
  { symbol: "AAPL", name: "Apple", start: 148, drift: 0.00045, vol: 0.011 },
  { symbol: "MSFT", name: "Microsoft", start: 136, drift: 0.0004, vol: 0.01 },
  { symbol: "NVDA", name: "NVIDIA", start: 162, drift: 0.00085, vol: 0.021 },
  { symbol: "INFY", name: "Infosys", start: 96, drift: 0.00038, vol: 0.013 },
  { symbol: "TCS", name: "TCS", start: 124, drift: 0.00032, vol: 0.011 },
  { symbol: "AMZN", name: "Amazon", start: 158, drift: 0.00042, vol: 0.015 },
  { symbol: "JPM", name: "JPMorgan", start: 112, drift: 0.00022, vol: 0.012 },
  { symbol: "XOM", name: "Exxon", start: 104, drift: 0.00016, vol: 0.014 },
];

export const DEFAULT_SELECTED = ["AAPL", "MSFT", "INFY", "TCS", "JPM", "XOM"];

const WINDOW = 48;

export function nextUnit(state: number): { value: number; state: number } {
  let a = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return { value, state: a >>> 0 };
}

export function nextGaussian(state: number): { value: number; state: number } {
  const u = nextUnit(state);
  const v = nextUnit(u.state);
  const value = Math.sqrt(-2 * Math.log(Math.max(u.value, 1e-12))) * Math.cos(Math.PI * 2 * v.value);
  return { value, state: v.state };
}

export function createHistory(seed: number): { rng: number; history: Record<string, number[]> } {
  let rng = seed >>> 0;
  const history: Record<string, number[]> = {};
  for (const asset of UNIVERSE) {
    const series: number[] = [];
    let price = asset.start;
    for (let i = 0; i < WINDOW; i++) {
      const g = nextGaussian(rng);
      rng = g.state;
      price = Math.max(8, price * Math.exp(asset.drift - 0.5 * asset.vol * asset.vol + asset.vol * g.value));
      series.push(price);
    }
    history[asset.symbol] = series;
  }
  return { rng, history };
}

export function stepHistory(
  rng: number,
  history: Record<string, number[]>,
): { rng: number; history: Record<string, number[]> } {
  let state = rng;
  const next: Record<string, number[]> = {};
  for (const asset of UNIVERSE) {
    const g = nextGaussian(state);
    state = g.state;
    const last = history[asset.symbol]?.at(-1) ?? asset.start;
    const price = Math.max(8, last * Math.exp(asset.drift - 0.5 * asset.vol * asset.vol + asset.vol * g.value));
    const series = (history[asset.symbol] ?? []).slice(-(WINDOW - 1));
    series.push(price);
    next[asset.symbol] = series;
  }
  return { rng: state, history: next };
}

export function lastPrice(history: Record<string, number[]>, symbol: string): number {
  return history[symbol]?.at(-1) ?? 0;
}

export function realizedVol(prices: number[]): number {
  if (prices.length < 3) return 0;
  const tail = prices.slice(-21);
  const rets: number[] = [];
  for (let i = 1; i < tail.length; i++) {
    const prev = tail[i - 1];
    const curr = tail[i];
    if (prev > 0 && curr > 0) rets.push(Math.log(curr / prev));
  }
  if (rets.length < 2) return 0;
  const mean = rets.reduce((sum, v) => sum + v, 0) / rets.length;
  const variance = rets.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (rets.length - 1);
  return Math.sqrt(Math.max(variance, 0)) * Math.sqrt(252);
}

export function assetBySymbol(symbol: string): AssetSpec | undefined {
  return UNIVERSE.find((asset) => asset.symbol === symbol);
}
