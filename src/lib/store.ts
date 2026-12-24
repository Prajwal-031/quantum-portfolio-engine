import { create } from "zustand";
import {
  crc32String,
  hex32,
  runPipeline,
  type Backend,
  type Limits,
  type PhaseName,
  type RunResult,
} from "@/lib/engine/core";
import { DEFAULT_SELECTED, UNIVERSE, createHistory, stepHistory } from "@/lib/engine/tape";

export type BusFrame = {
  seq: number;
  channel: string;
  event: string;
  crc: string;
  time: string;
  summary: string;
};

export type RunPhase = PhaseName | "idle" | "done" | "error";

const seeded = createHistory(0x51a7c0de);
const TTL_MS = 4500;
const STEP_MS = 1200;

export const FEED_TTL_MS = TTL_MS;

const defaultLimits: Limits = {
  maxWeight: 0.5,
  maxVol: 0.45,
  minCash: 0,
  slippageBps: 25,
  minNotional: 10,
};

function openingFrame(): BusFrame {
  const channel = "telemetry";
  const event = "cfs_heartbeat";
  const seq = 1;
  return {
    seq,
    channel,
    event,
    crc: hex32(crc32String(`${channel}:${seq}:${event}`)),
    time: "—",
    summary: "lifecycle ACTIVE",
  };
}

type Persisted = {
  selected?: string[];
  holdings?: Record<string, number>;
  budget?: number;
  risk?: number;
  backend?: Backend;
  layers?: number;
  shots?: number;
  limits?: Partial<Limits>;
  requireParity?: boolean;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function readSettings(): Persisted {
  if (typeof localStorage === "undefined") return {};
  try {
    const raw = localStorage.getItem("qbus-settings");
    if (!raw) return {};
    const data = JSON.parse(raw) as Persisted;
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

function sanitize(data: Persisted) {
  const known = new Set(UNIVERSE.map((asset) => asset.symbol));
  const order = UNIVERSE.map((asset) => asset.symbol);
  const selected = Array.isArray(data.selected)
    ? order.filter((symbol) => data.selected?.includes(symbol) && known.has(symbol))
    : undefined;
  const holdings: Record<string, number> = {};
  if (data.holdings && typeof data.holdings === "object") {
    for (const symbol of order) {
      const value = data.holdings[symbol];
      if (typeof value === "number" && Number.isFinite(value)) holdings[symbol] = clamp(Math.round(value), 0, 3);
    }
  }
  const backends: Backend[] = ["qaoa", "vqe", "exact", "auto"];
  const backend = backends.includes(data.backend as Backend) ? (data.backend as Backend) : undefined;
  const shots = [512, 1024, 2048, 4096].includes(data.shots ?? 0) ? data.shots : undefined;
  const layers = [1, 2, 3, 4].includes(data.layers ?? 0) ? data.layers : undefined;
  const limits = data.limits
    ? {
        maxWeight:
          typeof data.limits.maxWeight === "number" ? clamp(data.limits.maxWeight, 0.25, 0.8) : defaultLimits.maxWeight,
        maxVol: typeof data.limits.maxVol === "number" ? clamp(data.limits.maxVol, 0.15, 0.7) : defaultLimits.maxVol,
        minCash: 0,
        slippageBps: 25,
        minNotional: 10,
      }
    : undefined;
  return {
    selected: selected && selected.length >= 2 ? selected : undefined,
    holdings: Object.keys(holdings).length ? holdings : undefined,
    budget: typeof data.budget === "number" ? clamp(data.budget, 240, 1600) : undefined,
    risk: typeof data.risk === "number" ? clamp(data.risk, 0.1, 2.5) : undefined,
    backend,
    layers,
    shots,
    limits,
    requireParity: typeof data.requireParity === "boolean" ? data.requireParity : undefined,
  };
}

type BookState = {
  rng: number;
  history: Record<string, number[]>;
  selected: string[];
  holdings: Record<string, number>;
  budget: number;
  risk: number;
  backend: Backend;
  layers: number;
  shots: number;
  limits: Limits;
  requireParity: boolean;
  frozen: boolean;
  lastStep: number;
  now: number;
  linked: boolean;
  beats: number;
  crcFault: { symbol: string; until: number } | null;
  estop: boolean;
  phase: RunPhase;
  running: boolean;
  error: string | null;
  result: RunResult | null;
  bus: BusFrame[];
  seq: number;
  boot: () => void;
  pulse: (now: number) => void;
  toggleSymbol: (symbol: string) => void;
  setHolding: (symbol: string, lots: number) => void;
  setBudget: (value: number) => void;
  setRisk: (value: number) => void;
  setBackend: (backend: Backend) => void;
  setLayers: (layers: number) => void;
  setShots: (shots: number) => void;
  setLimit: (key: keyof Limits, value: number) => void;
  setRequireParity: (value: boolean) => void;
  toggleFreeze: () => void;
  injectCrc: (symbol: string) => void;
  toggleEstop: () => void;
  run: () => Promise<void>;
};

let booted = false;
let runToken = 0;

function remember(state: BookState) {
  if (typeof localStorage === "undefined") return;
  const payload = {
    selected: state.selected,
    holdings: state.holdings,
    budget: state.budget,
    risk: state.risk,
    backend: state.backend,
    layers: state.layers,
    shots: state.shots,
    limits: state.limits,
    requireParity: state.requireParity,
  };
  localStorage.setItem("qbus-settings", JSON.stringify(payload));
}

export const useBook = create<BookState>((set, get) => {
  const push = (channel: "telemetry" | "orders", event: string, summary: string) => {
    const state = get();
    const seq = state.seq + 1;
    const frame: BusFrame = {
      seq,
      channel,
      event,
      crc: hex32(crc32String(`${channel}:${seq}:${event}`)),
      time: new Date().toISOString().slice(11, 19),
      summary,
    };
    set({ seq, bus: [frame, ...state.bus].slice(0, 24) });
  };

  return {
    rng: seeded.rng,
    history: seeded.history,
    selected: DEFAULT_SELECTED,
    holdings: { TCS: 1 },
    budget: 640,
    risk: 0.8,
    backend: "qaoa",
    layers: 3,
    shots: 2048,
    limits: defaultLimits,
    requireParity: false,
    frozen: false,
    lastStep: 0,
    now: 0,
    linked: false,
    beats: 0,
    crcFault: null,
    estop: false,
    phase: "idle",
    running: false,
    error: null,
    result: null,
    bus: [openingFrame()],
    seq: 1,
    boot: () => {
      if (booted) return;
      booted = true;
      const now = Date.now();
      const saved = sanitize(readSettings());
      set({
        linked: true,
        now,
        lastStep: now,
        ...(saved.selected ? { selected: saved.selected } : {}),
        ...(saved.holdings ? { holdings: { ...get().holdings, ...saved.holdings } } : {}),
        ...(saved.budget !== undefined ? { budget: saved.budget } : {}),
        ...(saved.risk !== undefined ? { risk: saved.risk } : {}),
        ...(saved.backend ? { backend: saved.backend } : {}),
        ...(saved.layers ? { layers: saved.layers } : {}),
        ...(saved.shots ? { shots: saved.shots } : {}),
        ...(saved.limits ? { limits: saved.limits } : {}),
        ...(saved.requireParity !== undefined ? { requireParity: saved.requireParity } : {}),
      });
      void get().run();
    },
    pulse: (now) => {
      const state = get();
      if (!state.linked) return;
      let { rng, history, lastStep, beats, crcFault } = state;
      if (crcFault && now > crcFault.until) crcFault = null;
      if (!state.frozen && now - state.lastStep >= STEP_MS) {
        const stepped = stepHistory(rng, history);
        rng = stepped.rng;
        history = stepped.history;
        lastStep = now;
        beats += 1;
        if (beats % 4 === 0) {
          set({ rng, history, lastStep, now, beats, crcFault });
          push("telemetry", "market_heartbeat", `tape +1 session · ttl ${TTL_MS} ms`);
          return;
        }
      }
      set({ rng, history, lastStep, now, beats, crcFault });
    },
    toggleSymbol: (symbol) => {
      const state = get();
      const has = state.selected.includes(symbol);
      const next = has ? state.selected.filter((item) => item !== symbol) : [...state.selected, symbol];
      if (next.length < 2) return;
      const order = UNIVERSE.map((asset) => asset.symbol);
      next.sort((a, b) => order.indexOf(a) - order.indexOf(b));
      const holdings = { ...state.holdings };
      if (has) holdings[symbol] = 0;
      const updated = { ...state, selected: next, holdings };
      set({ selected: next, holdings });
      remember(updated);
    },
    setHolding: (symbol, lots) => {
      const holdings = { ...get().holdings, [symbol]: clamp(lots, 0, 3) };
      set({ holdings });
      remember({ ...get(), holdings });
    },
    setBudget: (value) => {
      const budget = clamp(value, 240, 1600);
      set({ budget });
      remember({ ...get(), budget });
    },
    setRisk: (value) => {
      const risk = clamp(value, 0.1, 2.5);
      set({ risk });
      remember({ ...get(), risk });
    },
    setBackend: (backend) => {
      set({ backend });
      remember({ ...get(), backend });
    },
    setLayers: (layers) => {
      set({ layers });
      remember({ ...get(), layers });
    },
    setShots: (shots) => {
      set({ shots });
      remember({ ...get(), shots });
    },
    setLimit: (key, value) => {
      const limits = { ...get().limits, [key]: value };
      set({ limits });
      remember({ ...get(), limits });
    },
    setRequireParity: (requireParity) => {
      set({ requireParity });
      remember({ ...get(), requireParity });
    },
    toggleFreeze: () => {
      const frozen = !get().frozen;
      set({ frozen });
      push("telemetry", "feed_link", frozen ? "tape frozen" : "tape live");
    },
    injectCrc: (symbol) => {
      set({ crcFault: { symbol, until: Date.now() + 2500 } });
      push("telemetry", "crc_reject", `${symbol} CRC mismatch · tick dropped`);
    },
    toggleEstop: () => {
      const estop = !get().estop;
      set({ estop, error: null });
      push(
        "telemetry",
        "cfs_heartbeat",
        estop ? "hold LATCHED · lifecycle SAFE" : "hold released · lifecycle ACTIVE",
      );
    },
    run: async () => {
      const token = ++runToken;
      const state = get();
      if (state.estop) {
        set({ error: "Hold is latched. Release it before running the book.", phase: "error", running: false });
        push("orders", "interlock_decision", "refused · E_STOP_LATCHED");
        return;
      }
      set({ running: true, error: null, phase: "ingest" });
      try {
        const fresh = get();
        const age = fresh.linked ? fresh.now - fresh.lastStep : 0;
        const result = await runPipeline(
          {
            symbols: fresh.selected,
            history: fresh.history,
            holdings: fresh.holdings,
            budgetUsd: fresh.budget,
            riskAversion: fresh.risk,
            backend: fresh.backend,
            layers: fresh.layers,
            shots: fresh.shots,
            feedHealthy: !fresh.linked || age < TTL_MS,
            estop: fresh.estop,
            limits: fresh.limits,
            requireParity: fresh.requireParity,
            priors: fresh.selected.map(
              (symbol) => (UNIVERSE.find((asset) => asset.symbol === symbol)?.drift ?? 0) * 252,
            ),
          },
          (phase) => {
            if (token === runToken) set({ phase });
          },
        );
        if (token !== runToken) return;
        set({ result, running: false, phase: "done", error: null });
        for (const event of result.events) push(event.channel, event.event, event.summary);
      } catch (error) {
        if (token !== runToken) return;
        set({
          running: false,
          phase: "error",
          error: error instanceof Error ? error.message : "The run failed.",
        });
      }
    },
  };
});
