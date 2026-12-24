import { r as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { i as SliderTrack, n as SliderRange, r as SliderThumb, t as Slider$1 } from "../_libs/@radix-ui/react-slider+[...].mjs";
import { n as SwitchThumb, t as Switch$1 } from "../_libs/@radix-ui/react-switch+[...].mjs";
import { t as create } from "../_libs/zustand.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-CwkgyAVj.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonVariants = cva("inline-flex items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-[opacity,transform] duration-150 ease-smooth focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40 min-h-11", {
	variants: { variant: {
		primary: "bg-primary text-primary-foreground hover:opacity-90",
		secondary: "border border-border bg-secondary text-secondary-foreground hover:opacity-90",
		ghost: "bg-transparent text-foreground hover:bg-muted",
		destructive: "bg-destructive text-destructive-foreground hover:opacity-90"
	} },
	defaultVariants: { variant: "primary" }
});
function Button({ className, variant, type = "button", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type,
		className: cn(buttonVariants({ variant }), className),
		...props
	});
}
function Slider({ value, min, max, step, label, onValueChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Slider$1, {
		className: "relative flex h-11 w-full touch-none items-center select-none",
		min,
		max,
		step,
		value: [value],
		onValueChange: (next) => onValueChange(next[0] ?? value),
		"aria-label": label,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderTrack, {
			className: "relative h-1.5 w-full grow rounded-full bg-muted",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderRange, { className: "absolute h-full rounded-full bg-primary" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderThumb, { className: "block size-5 rounded-full border border-border bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" })]
	});
}
function Switch(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch$1, {
		className: "relative inline-flex h-8 w-14 shrink-0 items-center rounded-full bg-muted transition-colors duration-150 data-[state=checked]:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
		...props,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SwitchThumb, { className: "absolute left-1 block size-6 rounded-full bg-foreground transition-transform duration-150 ease-smooth data-[state=checked]:translate-x-6 data-[state=checked]:bg-primary-foreground" })
	});
}
var CRC_TABLE = (() => {
	const table = /* @__PURE__ */ new Uint32Array(256);
	for (let i = 0; i < 256; i++) {
		let c = i;
		for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ c >>> 1 : c >>> 1;
		table[i] = c >>> 0;
	}
	return table;
})();
function crc32(bytes) {
	let c = 0xffffffff;
	for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 255] ^ c >>> 8;
	return (c ^ 0xffffffff) >>> 0;
}
function crc32String(value) {
	return crc32(new TextEncoder().encode(value));
}
function hex32(value) {
	return (value >>> 0).toString(16).padStart(8, "0");
}
function mulberry32(seed) {
	let a = seed >>> 0;
	return () => {
		a = a + 0x6d2b79f5 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function eigenvaluesSymmetric(input) {
	const n = input.length;
	const a = input.map((row) => row.slice());
	for (let sweep = 0; sweep < 40; sweep++) {
		let off = 0;
		for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] * a[p][q];
		if (off < 1e-20) break;
		for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
			const apq = a[p][q];
			if (Math.abs(apq) < 1e-15) continue;
			const app = a[p][p];
			const aqq = a[q][q];
			let t;
			if (Math.abs(aqq - app) < 1e-18 * (Math.abs(app) + Math.abs(aqq) + 1)) t = apq >= 0 ? 1 : -1;
			else {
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
	return a.map((row, i) => row[i]);
}
function logReturnMatrix(history, symbols) {
	const minLen = Math.min(...symbols.map((symbol) => history[symbol]?.length ?? 0));
	if (!Number.isFinite(minLen) || minLen < 3) throw new Error("Need at least three session prints before the covariance will settle.");
	const columns = symbols.map((symbol) => history[symbol].slice(-minLen));
	const rows = [];
	for (let t = 0; t < minLen - 1; t++) {
		const row = [];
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
function ledoitWolf(returns, annualization = 252) {
	const samples = returns.length;
	const n = returns[0]?.length ?? 0;
	if (samples < 2 || n < 1) throw new Error("Not enough returns to estimate a covariance.");
	const mean = Array(n).fill(0);
	for (const row of returns) for (let i = 0; i < n; i++) mean[i] += row[i];
	for (let i = 0; i < n; i++) mean[i] /= samples;
	const centered = returns.map((row) => row.map((value, i) => value - mean[i]));
	const sample = Array.from({ length: n }, () => Array(n).fill(0));
	const denom = Math.max(samples - 1, 1);
	for (const row of centered) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) sample[i][j] += row[i] * row[j] / denom;
	let trace = 0;
	for (let i = 0; i < n; i++) trace += sample[i][i];
	const muBar = trace / n;
	const y = centered.map((row) => row.map((value) => value * value));
	const yy = Array.from({ length: n }, () => Array(n).fill(0));
	for (const row of y) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) yy[i][j] += row[i] * row[j];
	let phi = 0;
	for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) phi += yy[i][j] / samples - sample[i][j] ** 2;
	let gamma = 0;
	for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
		const target = i === j ? muBar : 0;
		const diff = sample[i][j] - target;
		gamma += diff * diff;
	}
	const kappa = phi / Math.max(gamma, 1e-12);
	const shrinkage = Math.min(1, Math.max(.05, kappa / Math.max(samples, 1)));
	const sigma = Array.from({ length: n }, () => Array(n).fill(0));
	for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
		const target = i === j ? muBar : 0;
		sigma[i][j] = ((1 - shrinkage) * sample[i][j] + shrinkage * target) * annualization;
	}
	for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
		const avg = .5 * (sigma[i][j] + sigma[j][i]);
		sigma[i][j] = avg;
		sigma[j][i] = avg;
	}
	return {
		mu: mean.map((value) => value * annualization),
		sigma,
		shrinkage
	};
}
function tuneLambda(mu, sigma, risk, alpha) {
	let peak = .001;
	for (let i = 0; i < mu.length; i++) {
		let row = 0;
		for (let j = 0; j < sigma.length; j++) row += Math.abs(sigma[i][j]);
		peak = Math.max(peak, Math.abs(mu[i]) + risk * row);
	}
	return alpha * peak;
}
function encodeQubo(input) {
	const n = input.symbols.length;
	if (input.mu.length !== n || input.costs.length !== n || input.sigma.length !== n) throw new Error("The book, the returns, and the covariance are different lengths.");
	const lambda = tuneLambda(input.mu, input.sigma, input.risk, 2);
	const matrix = Array.from({ length: n }, () => Array(n).fill(0));
	for (let i = 0; i < n; i++) {
		matrix[i][i] = input.risk * input.sigma[i][i] - input.mu[i] + lambda * (input.costs[i] ** 2 - 2 * input.budget * input.costs[i]);
		for (let j = i + 1; j < n; j++) matrix[i][j] = 2 * input.risk * input.sigma[i][j] + 2 * lambda * input.costs[i] * input.costs[j];
	}
	const linearH = Array(n).fill(0);
	const quadraticJ = Array.from({ length: n }, () => Array(n).fill(0));
	for (let i = 0; i < n; i++) {
		let coupling = 0;
		for (let j = 0; j < n; j++) if (j !== i) coupling += matrix[Math.min(i, j)][Math.max(i, j)];
		linearH[i] = -.5 * matrix[i][i] - .25 * coupling;
		for (let j = i + 1; j < n; j++) quadraticJ[i][j] = .25 * matrix[i][j];
	}
	let diag = 0;
	let upper = 0;
	for (let i = 0; i < n; i++) {
		diag += matrix[i][i];
		for (let j = i + 1; j < n; j++) upper += matrix[i][j];
	}
	const offset = .5 * diag + .25 * upper + lambda * input.budget ** 2;
	const values = eigenvaluesSymmetric(input.sigma.map((row, i) => row.map((value, j) => value + (i === j ? 1e-9 : 0))));
	const maxEig = Math.max(...values);
	const minEig = Math.min(...values);
	const condition = maxEig / Math.max(minEig, 1e-12);
	if (condition > 1e6) throw new Error("The covariance is too ill-conditioned to encode. Wait for a longer tape.");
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
		crc
	};
}
function quboEnergy(problem, x) {
	const q = problem.matrix;
	let energy = problem.lambda * problem.budget * problem.budget;
	for (let i = 0; i < x.length; i++) {
		energy += q[i][i] * x[i] * x[i];
		for (let j = i + 1; j < x.length; j++) energy += q[i][j] * x[i] * x[j];
	}
	return energy;
}
function isingEnergy(problem, x) {
	const z = x.map((bit) => 1 - 2 * bit);
	let energy = problem.offset;
	for (let i = 0; i < z.length; i++) energy += problem.linearH[i] * z[i];
	for (let i = 0; i < z.length; i++) for (let j = i + 1; j < z.length; j++) energy += problem.quadraticJ[i][j] * z[i] * z[j];
	return energy;
}
function bitsOf(index, n) {
	const bits = [];
	for (let i = 0; i < n; i++) bits.push(index >> n - 1 - i & 1);
	return bits;
}
function bitstring(bits) {
	return bits.join("");
}
function fits(problem, bits) {
	let spent = 0;
	for (let i = 0; i < bits.length; i++) spent += problem.costs[i] * bits[i];
	return spent <= problem.budget + 1e-6;
}
function isingDiagonal(problem) {
	const n = problem.linearH.length;
	const total = 1 << n;
	const out = new Float64Array(total);
	for (let index = 0; index < total; index++) {
		const bits = bitsOf(index, n);
		out[index] = isingEnergy(problem, bits);
	}
	return out;
}
function solveExact(problem) {
	const started = performance.now();
	const n = problem.linearH.length;
	const total = 1 << n;
	let bestEnergy = 1e400;
	let bestIndex = 0;
	const x = Array(n).fill(0);
	for (let index = 0; index < total; index++) {
		for (let i = 0; i < n; i++) x[i] = index >> n - 1 - i & 1;
		const energy = quboEnergy(problem, x);
		if (energy < bestEnergy) {
			bestEnergy = energy;
			bestIndex = index;
		}
	}
	return {
		bits: bitsOf(bestIndex, n),
		energy: bestEnergy,
		index: bestIndex,
		ms: performance.now() - started
	};
}
function projectContinuous(x, costs, budget) {
	const next = x.map((value) => Math.min(1, Math.max(0, value)));
	let spent = 0;
	for (let i = 0; i < next.length; i++) spent += costs[i] * next[i];
	if (spent > budget && spent > 0) {
		const scale = budget / spent;
		for (let i = 0; i < next.length; i++) next[i] *= scale;
	}
	return next;
}
function solveContinuous(problem) {
	const started = performance.now();
	const n = problem.linearH.length;
	const loss = (x) => quboEnergy(problem, x);
	const polish = (start) => {
		let x = projectContinuous(start, problem.costs, problem.budget);
		let step = .35;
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
			else step *= .6;
		}
		return x;
	};
	const greedy = Array(n).fill(0);
	const order = [...Array(n).keys()].sort((a, b) => problem.matrix[a][a] - problem.matrix[b][b]);
	let spent = 0;
	for (const index of order) if (spent + problem.costs[index] <= problem.budget) {
		greedy[index] = 1;
		spent += problem.costs[index];
	}
	const fromGreedy = polish(greedy);
	const fromHalf = polish(Array(n).fill(.5));
	const x = loss(fromGreedy) <= loss(fromHalf) ? fromGreedy : fromHalf;
	return {
		x,
		energy: loss(x),
		ms: performance.now() - started
	};
}
function circuitMetrics(problem, layers) {
	const n = problem.linearH.length;
	let edges = 0;
	for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.abs(problem.quadraticJ[i][j]) >= 1e-6) edges++;
	return {
		cnots: 2 * edges * layers,
		depth: layers * (2 + 2 * Math.max(Math.floor(edges / Math.max(n, 1)), 1))
	};
}
function applyMixer(re, im, n, beta, scratchRe, scratchIm) {
	const c = Math.cos(beta);
	const s = Math.sin(beta);
	const total = re.length;
	let srcRe = re;
	let srcIm = im;
	let dstRe = scratchRe;
	let dstIm = scratchIm;
	for (let q = 0; q < n; q++) {
		const stride = 1 << n - 1 - q;
		for (let base = 0; base < total; base += stride << 1) for (let k = 0; k < stride; k++) {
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
function prepareState(params, layers, costs, n, scratch) {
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
function expectation(probs, costs) {
	let value = 0;
	for (let i = 0; i < probs.length; i++) value += probs[i] * costs[i];
	return value;
}
function cvarOf(probs, costs, alpha) {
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
function nelderMead(fn, start, maxIter) {
	const n = start.length;
	const simplex = [start.slice()];
	for (let i = 0; i < n; i++) {
		const point = start.slice();
		point[i] += .18;
		simplex.push(point);
	}
	const scores = simplex.map((point) => fn(point));
	for (let iter = 0; iter < maxIter; iter++) {
		const order = scores.map((score, index) => ({
			score,
			index
		})).sort((a, b) => a.score - b.score);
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
			const contracted = centroid.map((value, d) => value + .5 * (simplex[worst][d] - value));
			const contractedScore = fn(contracted);
			if (contractedScore < scores[worst]) {
				simplex[worst] = contracted;
				scores[worst] = contractedScore;
			} else for (let k = 0; k < simplex.length; k++) {
				if (k === best) continue;
				simplex[k] = simplex[best].map((value, d) => value + .5 * (simplex[k][d] - value));
				scores[k] = fn(simplex[k]);
			}
		}
	}
	let best = 0;
	for (let i = 1; i < scores.length; i++) if (scores[i] < scores[best]) best = i;
	return simplex[best];
}
function schedule(layers, shift) {
	const params = [];
	for (let i = 0; i < layers; i++) {
		const t = layers === 1 ? .5 : i / (layers - 1);
		params.push(.25 + t * .7 + .12 * Math.sin(shift + i));
	}
	for (let i = 0; i < layers; i++) {
		const t = layers === 1 ? .5 : i / (layers - 1);
		params.push(.7 - t * .4 + .1 * Math.cos(shift * 1.3 + i));
	}
	return params;
}
function sampleIndex(cdf, u) {
	let lo = 0;
	let hi = cdf.length - 1;
	while (lo < hi) {
		const mid = lo + hi >> 1;
		if (cdf[mid] < u) lo = mid + 1;
		else hi = mid;
	}
	return lo;
}
function solveQaoa(problem, options) {
	const n = problem.linearH.length;
	if (n > 12) return solveAnneal(problem, "Qubit cap exceeded");
	const costs = isingDiagonal(problem);
	const total = costs.length;
	const scratch = {
		re: new Float64Array(total),
		im: new Float64Array(total),
		scratchRe: new Float64Array(total),
		scratchIm: new Float64Array(total),
		probs: new Float64Array(total)
	};
	const objective = (params) => {
		prepareState(params, options.layers, costs, n, scratch);
		return options.mode === "expectation" ? expectation(scratch.probs, costs) : cvarOf(scratch.probs, costs, .25);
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
	const counts = /* @__PURE__ */ new Map();
	for (let shot = 0; shot < options.shots; shot++) {
		const index = sampleIndex(cdf, rng() * acc);
		counts.set(index, (counts.get(index) ?? 0) + 1);
	}
	const candidates = [...counts.entries()].sort((a, b) => costs[a[0]] - costs[b[0]] || b[1] - a[1]).slice(0, 8).map(([index, count]) => {
		const lots = bitsOf(index, n);
		return {
			bitstring: bitstring(lots),
			energy: costs[index],
			probability: count / options.shots,
			feasible: fits(problem, lots),
			lots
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
		cvarEnergy: cvarOf(probs, costs, .25),
		expectation: expect,
		depth: metrics.depth,
		cnots: metrics.cnots,
		shots: options.shots,
		fallback: false,
		fallbackReason: null,
		overlap,
		bestEnergy
	};
}
function solveAnneal(problem, reason) {
	const n = problem.linearH.length;
	const rng = mulberry32(42);
	let current = Array(n).fill(0);
	let currentEnergy = quboEnergy(problem, current);
	let best = current.slice();
	let bestEnergy = currentEnergy;
	for (let step = 0; step < 600; step++) {
		const temp = Math.max(.05, 5 * .99 ** step);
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
	const lots = best.map((value) => value >= .5 ? 1 : 0);
	return {
		backend: "classical_sa_fallback",
		candidates: [{
			bitstring: bitstring(lots),
			energy: bestEnergy,
			probability: 1,
			feasible: fits(problem, lots),
			lots
		}],
		cvarEnergy: bestEnergy,
		expectation: bestEnergy,
		depth: 0,
		cnots: 0,
		shots: 0,
		fallback: true,
		fallbackReason: reason,
		overlap: 0,
		bestEnergy
	};
}
function allocationFromExact(problem, exact) {
	const n = problem.linearH.length;
	const total = 1 << n;
	const ranked = [];
	const x = Array(n).fill(0);
	for (let index = 0; index < total; index++) {
		for (let i = 0; i < n; i++) x[i] = index >> n - 1 - i & 1;
		ranked.push({
			index,
			energy: quboEnergy(problem, x)
		});
	}
	ranked.sort((a, b) => a.energy - b.energy);
	return {
		backend: "exact_miqp",
		candidates: ranked.slice(0, 8).map((row, rank) => {
			const lots = bitsOf(row.index, n);
			return {
				bitstring: bitstring(lots),
				energy: row.energy,
				probability: rank === 0 ? 1 : 0,
				feasible: fits(problem, lots),
				lots
			};
		}),
		cvarEnergy: exact.energy,
		expectation: exact.energy,
		depth: 0,
		cnots: 0,
		shots: 0,
		fallback: false,
		fallbackReason: null,
		overlap: 1,
		bestEnergy: exact.energy
	};
}
function round4(value) {
	return Math.round(value * 1e4) / 1e4;
}
function round6(value) {
	return value.toFixed(6);
}
function reconcile(input) {
	const vetoes = [];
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
			requiredCash: 0
		};
	}
	const best = feasible.reduce((winner, candidate) => candidate.energy < winner.energy ? candidate : winner);
	const weights = input.symbols.map((symbol, index) => ({
		symbol,
		lots: best.lots[index] ?? 0,
		price: input.prices[index],
		weight: 0
	}));
	const targetNotional = weights.reduce((sum, row) => sum + row.lots * row.price, 0);
	if (targetNotional > input.cash + 1e-6) vetoes.push(`BUDGET_CAP_EXCEEDED:${targetNotional.toFixed(2)}>${input.cash.toFixed(2)}`);
	let volatility = 0;
	if (targetNotional > 0) {
		for (const row of weights) row.weight = row.lots * row.price / targetNotional;
		const w = weights.map((row) => row.weight);
		let quad = 0;
		for (let i = 0; i < w.length; i++) for (let j = 0; j < w.length; j++) quad += w[i] * input.sigma[i][j] * w[j];
		volatility = Math.sqrt(Math.max(quad, 0));
		if (Math.max(...w) > input.limits.maxWeight + 1e-6) vetoes.push("CONCENTRATION_LIMIT_BREACHED");
		if (volatility > input.limits.maxVol) vetoes.push(`VOLATILITY_CAP_BREACHED:${volatility.toFixed(4)}>${input.limits.maxVol.toFixed(4)}`);
	}
	const slip = input.limits.slippageBps / 1e4;
	const sells = [];
	const buys = [];
	for (const row of weights) {
		const current = input.holdings[row.symbol] ?? 0;
		const delta = row.lots - current;
		if (Math.abs(delta) * row.price < input.limits.minNotional) continue;
		const side = delta < 0 ? "SELL" : "BUY";
		const lots = Math.abs(delta);
		const limit = round4(row.price * (delta < 0 ? 1 - slip : 1 + slip));
		const id = `ORD-${hex32(crc32String(`${input.allocation.backend}:${side}:${row.symbol}:${lots}`)).slice(0, 8).toUpperCase()}`;
		const crc = crc32String(`${id}:${side}:${row.symbol}:${lots}:${round6(limit)}`);
		const order = {
			id,
			side,
			symbol: row.symbol,
			lots,
			ref: row.price,
			limit,
			slippageBps: input.limits.slippageBps,
			crc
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
		requiredCash
	};
}
var GAP_THRESHOLD = 3;
function gapPct(energy, exact) {
	return (energy - exact) / Math.max(Math.abs(exact), 1e-9) * 100;
}
function benchmarkProblem(problem, layers, shots, reuseQaoa) {
	const exact = solveExact(problem);
	const continuous = solveContinuous(problem);
	let qaoa;
	let qaoaMs;
	if (reuseQaoa) {
		qaoa = reuseQaoa.allocation;
		qaoaMs = reuseQaoa.latencyMs;
	} else {
		const started = performance.now();
		qaoa = solveQaoa(problem, {
			layers,
			shots,
			seed: 42,
			mode: "cvar"
		});
		qaoaMs = performance.now() - started;
	}
	const bestQ = qaoa.candidates.reduce((best, candidate) => candidate.energy < best.energy ? candidate : best);
	const qGap = Math.max(0, gapPct(bestQ.energy, exact.energy));
	const cGap = gapPct(continuous.energy, exact.energy);
	const rows = [
		{
			id: "exact_miqp",
			label: "Exact",
			energy: exact.energy,
			gapPct: 0,
			feasible: fits(problem, exact.bits),
			latencyMs: exact.ms,
			detail: "All 2ⁿ lot combinations"
		},
		{
			id: "continuous",
			label: "Continuous",
			energy: continuous.energy,
			gapPct: cGap,
			feasible: true,
			latencyMs: continuous.ms,
			detail: "Fractional relaxation"
		},
		{
			id: "qaoa_hybrid",
			label: qaoa.fallback ? "Annealing" : "QAOA",
			energy: bestQ.energy,
			gapPct: qGap,
			feasible: bestQ.feasible,
			latencyMs: qaoaMs,
			detail: qaoa.fallback ? qaoa.fallbackReason ?? "Fallback" : `p=${layers} · ${shots} shots · CVaR 25%`
		}
	];
	return {
		exact,
		qaoa,
		benchmark: {
			rows,
			parityPassed: qGap < GAP_THRESHOLD && bestQ.feasible && !qaoa.fallback,
			qaoaGapPct: qGap,
			threshold: GAP_THRESHOLD
		}
	};
}
function chooseBackend(requested, n) {
	if (requested === "auto") {
		if (n <= 3) return "exact";
		if (n > 12) return "anneal";
		return "qaoa";
	}
	if (requested === "exact") return "exact";
	if (requested === "vqe") return n > 12 ? "anneal" : "vqe";
	return n > 12 ? "anneal" : "qaoa";
}
async function phase(name, onPhase) {
	onPhase?.(name);
	await new Promise((resolve) => setTimeout(resolve, 16));
}
async function runPipeline(input, onPhase) {
	const timings = {
		ingest: 0,
		encode: 0,
		solve: 0,
		interlock: 0,
		benchmark: 0
	};
	const events = [];
	await phase("ingest", onPhase);
	const startedIngest = performance.now();
	const estimated = ledoitWolf(logReturnMatrix(input.history, input.symbols));
	const mu = input.priors && input.priors.length === estimated.mu.length ? estimated.mu.map((value, index) => .15 * value + .85 * input.priors[index]) : estimated.mu;
	const prices = input.symbols.map((symbol) => {
		const price = input.history[symbol]?.at(-1);
		if (!(price && price > 0)) throw new Error(`No price for ${symbol}.`);
		return price;
	});
	timings.ingest = performance.now() - startedIngest;
	events.push({
		channel: "telemetry",
		event: "market_snapshot",
		summary: `Ledoit–Wolf κ ${estimated.shrinkage.toFixed(2)} · ${input.symbols.length} names`
	});
	await phase("encode", onPhase);
	const startedEncode = performance.now();
	if (!(input.budgetUsd > 0)) throw new Error("Cash has to be above zero.");
	const scale = input.budgetUsd;
	const problem = encodeQubo({
		id: `PROB-${hex32(crc32String(`${input.symbols.join(",")}:${input.riskAversion.toFixed(3)}:${input.budgetUsd.toFixed(2)}:${prices.map((p) => p.toFixed(4)).join(",")}`)).slice(0, 8).toUpperCase()}`,
		symbols: input.symbols,
		mu,
		sigma: estimated.sigma,
		costs: prices.map((price) => price / scale),
		budget: 1,
		risk: input.riskAversion
	});
	timings.encode = performance.now() - startedEncode;
	events.push({
		channel: "telemetry",
		event: "qubo_encoded",
		summary: `${problem.id} · λ ${problem.lambda.toFixed(3)} · cond ${problem.condition.toFixed(1)} · crc ${hex32(problem.crc)}`
	});
	await phase("solve", onPhase);
	const startedSolve = performance.now();
	const chosen = chooseBackend(input.backend, input.symbols.length);
	let executed;
	let reuseQaoa = null;
	if (chosen === "exact") executed = allocationFromExact(problem, solveExact(problem));
	else if (chosen === "anneal") executed = solveAnneal(problem, "Qubit cap exceeded");
	else {
		const solveStarted = performance.now();
		executed = solveQaoa(problem, {
			layers: input.layers,
			shots: input.shots,
			seed: 42,
			mode: chosen === "vqe" ? "expectation" : "cvar"
		});
		if (chosen === "qaoa") reuseQaoa = {
			allocation: executed,
			latencyMs: performance.now() - solveStarted
		};
	}
	timings.solve = performance.now() - startedSolve;
	events.push({
		channel: "telemetry",
		event: "solver_result",
		summary: `${executed.backend} · overlap ${(executed.overlap * 100).toFixed(1)}% · energy ${executed.bestEnergy.toFixed(4)}`
	});
	await phase("benchmark", onPhase);
	const startedBench = performance.now();
	const bench = benchmarkProblem(problem, input.layers, input.shots, reuseQaoa);
	if (chosen === "exact") executed = allocationFromExact(problem, bench.exact);
	timings.benchmark = performance.now() - startedBench;
	events.push({
		channel: "telemetry",
		event: "benchmark_diff",
		summary: `parity ${bench.benchmark.parityPassed ? "pass" : "fail"} · QAOA gap ${bench.benchmark.qaoaGapPct.toFixed(2)}%`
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
		feedHealthy: input.feedHealthy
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
		summary: verdict.passed ? `released ${verdict.orders.length} orders · notional ${verdict.targetNotional.toFixed(0)}` : `veto ${verdict.vetoes[0] ?? "blocked"}`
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
			mu: input.symbols.map((symbol, index) => ({
				symbol,
				mu: estimated.mu[index]
			}))
		},
		executed,
		verdict,
		benchmark: bench.benchmark,
		events,
		timings
	};
}
function usd(value, digits = 0) {
	return value.toLocaleString("en-US", {
		style: "currency",
		currency: "USD",
		minimumFractionDigits: digits,
		maximumFractionDigits: digits
	});
}
function px(value) {
	return usd(value, 2);
}
function pct(value, digits = 0) {
	return `${(value * 100).toFixed(digits)}%`;
}
function signedPctPoints(value) {
	return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}
function vetoText(code) {
	if (code === "E_STOP_LATCHED") return "Hold is latched, so nothing can leave the bus.";
	if (code === "STALE_MARKET_FEED_TTL") return "The market link aged out. Resume the tape and run again.";
	if (code === "NO_BUDGET_FEASIBLE_BITSTRING") return "Every strong bitstring costs more than the cash on hand.";
	if (code === "CONCENTRATION_LIMIT_BREACHED") return "One name would be heavier than the concentration cap.";
	if (code === "INSUFFICIENT_CASH_RESERVE") return "Selling first still would not cover the buys and the cash floor.";
	if (code === "PARITY_GATE_FAILED") return "QAOA missed the 3% parity gate, so the book was held.";
	if (code.startsWith("BUDGET_CAP_EXCEEDED")) return "The target book is larger than available cash.";
	if (code.startsWith("VOLATILITY_CAP_BREACHED")) {
		const [got, cap] = (code.split(":")[1] ?? "").split(">");
		const gotN = Number(got);
		const capN = Number(cap);
		if (Number.isFinite(gotN) && Number.isFinite(capN)) return `Volatility ${(gotN * 100).toFixed(1)}% is above the ${(capN * 100).toFixed(0)}% cap.`;
		return "Volatility is above the cap.";
	}
	return code;
}
var UNIVERSE = [
	{
		symbol: "AAPL",
		name: "Apple",
		start: 148,
		drift: 45e-5,
		vol: .011
	},
	{
		symbol: "MSFT",
		name: "Microsoft",
		start: 136,
		drift: 4e-4,
		vol: .01
	},
	{
		symbol: "NVDA",
		name: "NVIDIA",
		start: 162,
		drift: 85e-5,
		vol: .021
	},
	{
		symbol: "INFY",
		name: "Infosys",
		start: 96,
		drift: 38e-5,
		vol: .013
	},
	{
		symbol: "TCS",
		name: "TCS",
		start: 124,
		drift: 32e-5,
		vol: .011
	},
	{
		symbol: "AMZN",
		name: "Amazon",
		start: 158,
		drift: 42e-5,
		vol: .015
	},
	{
		symbol: "JPM",
		name: "JPMorgan",
		start: 112,
		drift: 22e-5,
		vol: .012
	},
	{
		symbol: "XOM",
		name: "Exxon",
		start: 104,
		drift: 16e-5,
		vol: .014
	}
];
var DEFAULT_SELECTED = [
	"AAPL",
	"MSFT",
	"INFY",
	"TCS",
	"JPM",
	"XOM"
];
var WINDOW = 48;
function nextUnit(state) {
	let a = state + 0x6d2b79f5 | 0;
	let t = Math.imul(a ^ a >>> 15, 1 | a);
	t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
	return {
		value: ((t ^ t >>> 14) >>> 0) / 4294967296,
		state: a >>> 0
	};
}
function nextGaussian(state) {
	const u = nextUnit(state);
	const v = nextUnit(u.state);
	return {
		value: Math.sqrt(-2 * Math.log(Math.max(u.value, 1e-12))) * Math.cos(Math.PI * 2 * v.value),
		state: v.state
	};
}
function createHistory(seed) {
	let rng = seed >>> 0;
	const history = {};
	for (const asset of UNIVERSE) {
		const series = [];
		let price = asset.start;
		for (let i = 0; i < WINDOW; i++) {
			const g = nextGaussian(rng);
			rng = g.state;
			price = Math.max(8, price * Math.exp(asset.drift - .5 * asset.vol * asset.vol + asset.vol * g.value));
			series.push(price);
		}
		history[asset.symbol] = series;
	}
	return {
		rng,
		history
	};
}
function stepHistory(rng, history) {
	let state = rng;
	const next = {};
	for (const asset of UNIVERSE) {
		const g = nextGaussian(state);
		state = g.state;
		const last = history[asset.symbol]?.at(-1) ?? asset.start;
		const price = Math.max(8, last * Math.exp(asset.drift - .5 * asset.vol * asset.vol + asset.vol * g.value));
		const series = (history[asset.symbol] ?? []).slice(-47);
		series.push(price);
		next[asset.symbol] = series;
	}
	return {
		rng: state,
		history: next
	};
}
function realizedVol(prices) {
	if (prices.length < 3) return 0;
	const tail = prices.slice(-21);
	const rets = [];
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
var seeded = createHistory(0x51a7c0de);
var TTL_MS = 4500;
var STEP_MS = 1200;
var defaultLimits = {
	maxWeight: .5,
	maxVol: .45,
	minCash: 0,
	slippageBps: 25,
	minNotional: 10
};
function openingFrame() {
	const channel = "telemetry";
	const event = "cfs_heartbeat";
	const seq = 1;
	return {
		seq,
		channel,
		event,
		crc: hex32(crc32String(`${channel}:${seq}:${event}`)),
		time: "—",
		summary: "lifecycle ACTIVE"
	};
}
function clamp(value, min, max) {
	return Math.min(max, Math.max(min, value));
}
function readSettings() {
	if (typeof localStorage === "undefined") return {};
	try {
		const raw = localStorage.getItem("qbus-settings");
		if (!raw) return {};
		const data = JSON.parse(raw);
		return data && typeof data === "object" ? data : {};
	} catch {
		return {};
	}
}
function sanitize(data) {
	const known = new Set(UNIVERSE.map((asset) => asset.symbol));
	const order = UNIVERSE.map((asset) => asset.symbol);
	const selected = Array.isArray(data.selected) ? order.filter((symbol) => data.selected?.includes(symbol) && known.has(symbol)) : void 0;
	const holdings = {};
	if (data.holdings && typeof data.holdings === "object") for (const symbol of order) {
		const value = data.holdings[symbol];
		if (typeof value === "number" && Number.isFinite(value)) holdings[symbol] = clamp(Math.round(value), 0, 3);
	}
	const backend = [
		"qaoa",
		"vqe",
		"exact",
		"auto"
	].includes(data.backend) ? data.backend : void 0;
	const shots = [
		512,
		1024,
		2048,
		4096
	].includes(data.shots ?? 0) ? data.shots : void 0;
	const layers = [
		1,
		2,
		3,
		4
	].includes(data.layers ?? 0) ? data.layers : void 0;
	const limits = data.limits ? {
		maxWeight: typeof data.limits.maxWeight === "number" ? clamp(data.limits.maxWeight, .25, .8) : defaultLimits.maxWeight,
		maxVol: typeof data.limits.maxVol === "number" ? clamp(data.limits.maxVol, .15, .7) : defaultLimits.maxVol,
		minCash: 0,
		slippageBps: 25,
		minNotional: 10
	} : void 0;
	return {
		selected: selected && selected.length >= 2 ? selected : void 0,
		holdings: Object.keys(holdings).length ? holdings : void 0,
		budget: typeof data.budget === "number" ? clamp(data.budget, 240, 1600) : void 0,
		risk: typeof data.risk === "number" ? clamp(data.risk, .1, 2.5) : void 0,
		backend,
		layers,
		shots,
		limits,
		requireParity: typeof data.requireParity === "boolean" ? data.requireParity : void 0
	};
}
var booted = false;
var runToken = 0;
function remember(state) {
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
		requireParity: state.requireParity
	};
	localStorage.setItem("qbus-settings", JSON.stringify(payload));
}
var useBook = create((set, get) => {
	const push = (channel, event, summary) => {
		const state = get();
		const seq = state.seq + 1;
		set({
			seq,
			bus: [{
				seq,
				channel,
				event,
				crc: hex32(crc32String(`${channel}:${seq}:${event}`)),
				time: (/* @__PURE__ */ new Date()).toISOString().slice(11, 19),
				summary
			}, ...state.bus].slice(0, 24)
		});
	};
	return {
		rng: seeded.rng,
		history: seeded.history,
		selected: DEFAULT_SELECTED,
		holdings: { TCS: 1 },
		budget: 640,
		risk: .8,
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
				...saved.selected ? { selected: saved.selected } : {},
				...saved.holdings ? { holdings: {
					...get().holdings,
					...saved.holdings
				} } : {},
				...saved.budget !== void 0 ? { budget: saved.budget } : {},
				...saved.risk !== void 0 ? { risk: saved.risk } : {},
				...saved.backend ? { backend: saved.backend } : {},
				...saved.layers ? { layers: saved.layers } : {},
				...saved.shots ? { shots: saved.shots } : {},
				...saved.limits ? { limits: saved.limits } : {},
				...saved.requireParity !== void 0 ? { requireParity: saved.requireParity } : {}
			});
			get().run();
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
					set({
						rng,
						history,
						lastStep,
						now,
						beats,
						crcFault
					});
					push("telemetry", "market_heartbeat", `tape +1 session · ttl ${TTL_MS} ms`);
					return;
				}
			}
			set({
				rng,
				history,
				lastStep,
				now,
				beats,
				crcFault
			});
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
			const updated = {
				...state,
				selected: next,
				holdings
			};
			set({
				selected: next,
				holdings
			});
			remember(updated);
		},
		setHolding: (symbol, lots) => {
			const holdings = {
				...get().holdings,
				[symbol]: clamp(lots, 0, 3)
			};
			set({ holdings });
			remember({
				...get(),
				holdings
			});
		},
		setBudget: (value) => {
			const budget = clamp(value, 240, 1600);
			set({ budget });
			remember({
				...get(),
				budget
			});
		},
		setRisk: (value) => {
			const risk = clamp(value, .1, 2.5);
			set({ risk });
			remember({
				...get(),
				risk
			});
		},
		setBackend: (backend) => {
			set({ backend });
			remember({
				...get(),
				backend
			});
		},
		setLayers: (layers) => {
			set({ layers });
			remember({
				...get(),
				layers
			});
		},
		setShots: (shots) => {
			set({ shots });
			remember({
				...get(),
				shots
			});
		},
		setLimit: (key, value) => {
			const limits = {
				...get().limits,
				[key]: value
			};
			set({ limits });
			remember({
				...get(),
				limits
			});
		},
		setRequireParity: (requireParity) => {
			set({ requireParity });
			remember({
				...get(),
				requireParity
			});
		},
		toggleFreeze: () => {
			const frozen = !get().frozen;
			set({ frozen });
			push("telemetry", "feed_link", frozen ? "tape frozen" : "tape live");
		},
		injectCrc: (symbol) => {
			set({ crcFault: {
				symbol,
				until: Date.now() + 2500
			} });
			push("telemetry", "crc_reject", `${symbol} CRC mismatch · tick dropped`);
		},
		toggleEstop: () => {
			const estop = !get().estop;
			set({
				estop,
				error: null
			});
			push("telemetry", "cfs_heartbeat", estop ? "hold LATCHED · lifecycle SAFE" : "hold released · lifecycle ACTIVE");
		},
		run: async () => {
			const token = ++runToken;
			if (get().estop) {
				set({
					error: "Hold is latched. Release it before running the book.",
					phase: "error",
					running: false
				});
				push("orders", "interlock_decision", "refused · E_STOP_LATCHED");
				return;
			}
			set({
				running: true,
				error: null,
				phase: "ingest"
			});
			try {
				const fresh = get();
				const age = fresh.linked ? fresh.now - fresh.lastStep : 0;
				const result = await runPipeline({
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
					priors: fresh.selected.map((symbol) => (UNIVERSE.find((asset) => asset.symbol === symbol)?.drift ?? 0) * 252)
				}, (phase) => {
					if (token === runToken) set({ phase });
				});
				if (token !== runToken) return;
				set({
					result,
					running: false,
					phase: "done",
					error: null
				});
				for (const event of result.events) push(event.channel, event.event, event.summary);
			} catch (error) {
				if (token !== runToken) return;
				set({
					running: false,
					phase: "error",
					error: error instanceof Error ? error.message : "The run failed."
				});
			}
		}
	};
});
var PHASES = [
	{
		id: "ingest",
		label: "Tape"
	},
	{
		id: "encode",
		label: "QUBO"
	},
	{
		id: "solve",
		label: "Solve"
	},
	{
		id: "benchmark",
		label: "Parity"
	},
	{
		id: "interlock",
		label: "Checks"
	}
];
var BACKENDS = [
	{
		value: "qaoa",
		label: "QAOA"
	},
	{
		value: "vqe",
		label: "VQE"
	},
	{
		value: "exact",
		label: "Exact"
	},
	{
		value: "auto",
		label: "Auto"
	}
];
function Console() {
	const book = useBook();
	(0, import_react.useEffect)(() => {
		useBook.getState().boot();
		const id = window.setInterval(() => useBook.getState().pulse(Date.now()), 500);
		return () => window.clearInterval(id);
	}, []);
	const age = book.linked ? Math.max(0, book.now - book.lastStep) : 0;
	const feedOk = !book.linked || age < 4500;
	const symbols = book.result?.problem.mu.map((row) => row.symbol) ?? book.selected;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-background text-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "sticky top-0 z-20 border-b border-border bg-background px-4 py-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-6xl flex-col gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-xs tracking-widest text-muted-foreground",
						children: "PAPER BOOK"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-lg font-medium tracking-tight",
						children: "Q-Bus"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2 sm:flex",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => void book.run(),
							disabled: book.running || book.estop,
							children: book.running ? "Working" : "Run book"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: book.estop ? "primary" : "destructive",
							onClick: book.toggleEstop,
							children: book.estop ? "Release hold" : "Engage hold"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Status, {
							ok: !book.estop,
							label: book.estop ? "Safe" : "Active"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Status, {
							ok: feedOk,
							label: book.linked ? feedOk ? `Link ${Math.ceil(age / 100) / 10}s` : "Link stale" : "Link syncing"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Status, {
							ok: book.result ? book.result.benchmark.parityPassed : true,
							label: book.result ? book.result.benchmark.parityPassed ? "Parity pass" : "Parity fail" : "Parity idle"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Status, {
							ok: !book.crcFault,
							label: book.crcFault ? `${book.crcFault.symbol} CRC` : "CRC clear"
						})
					]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto grid max-w-6xl gap-4 px-4 py-4 lg:grid-cols-[22rem_minmax(0,1fr)]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-border bg-card p-4 lg:self-start",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-medium",
						children: "Book"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: "Binary lots. Cash is the budget. Sells are priced first, then buys."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 flex flex-wrap gap-2",
						children: UNIVERSE.map((asset) => {
							const on = book.selected.includes(asset.symbol);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-pressed": on,
								onClick: () => book.toggleSymbol(asset.symbol),
								className: cn("min-h-11 rounded-md border px-3 text-sm transition-[background-color,border-color,color] duration-150", on ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground"),
								children: asset.symbol
							}, asset.symbol);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs text-muted-foreground",
						children: "At least two names. Deselecting clears that lot."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Cash",
						value: usd(book.budget),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
							label: "Cash",
							min: 240,
							max: 1600,
							step: 20,
							value: book.budget,
							onValueChange: book.setBudget
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Risk aversion",
						value: book.risk.toFixed(1),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
							label: "Risk aversion",
							min: .1,
							max: 2.5,
							step: .1,
							value: book.risk,
							onValueChange: book.setRisk
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 flex flex-col gap-2",
						children: book.selected.map((symbol) => {
							const asset = UNIVERSE.find((item) => item.symbol === symbol);
							const lots = book.holdings[symbol] ?? 0;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex min-h-11 items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm",
										children: symbol
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-xs text-muted-foreground",
										children: asset?.name
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "grid size-11 place-items-center rounded-md border border-border text-sm",
											onClick: () => book.setHolding(symbol, lots - 1),
											"aria-label": `Remove a ${symbol} lot`,
											children: "−"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-4 text-center font-mono text-sm tabular-nums",
											children: lots
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "grid size-11 place-items-center rounded-md border border-border text-sm",
											onClick: () => book.setHolding(symbol, lots + 1),
											"aria-label": `Add a ${symbol} lot`,
											children: "+"
										})
									]
								})]
							}, symbol);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-xs text-muted-foreground",
						children: "Solver"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Segmented, {
						value: book.backend,
						options: BACKENDS,
						onChange: book.setBackend
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs text-muted-foreground",
						children: "Auto uses exact search up to three names, then QAOA. VQE minimizes expected energy. QAOA minimizes CVaR."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-xs text-muted-foreground",
						children: "QAOA depth"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Segmented, {
						value: book.layers,
						options: [
							1,
							2,
							3,
							4
						].map((value) => ({
							value,
							label: String(value)
						})),
						onChange: book.setLayers
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-xs text-muted-foreground",
						children: "Shots"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Segmented, {
						value: book.shots,
						options: [
							512,
							1024,
							2048,
							4096
						].map((value) => ({
							value,
							label: String(value)
						})),
						onChange: book.setShots
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Concentration cap",
						value: pct(book.limits.maxWeight),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
							label: "Concentration cap",
							min: .25,
							max: .8,
							step: .05,
							value: book.limits.maxWeight,
							onValueChange: (value) => book.setLimit("maxWeight", value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Volatility cap",
						value: pct(book.limits.maxVol),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
							label: "Volatility cap",
							min: .15,
							max: .7,
							step: .05,
							value: book.limits.maxVol,
							onValueChange: (value) => book.setLimit("maxVol", value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-4 flex min-h-11 items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm",
							children: "Require parity gate"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-muted-foreground",
							children: "Hold the book if QAOA is more than 3% off exact."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							checked: book.requireParity,
							onCheckedChange: book.setRequireParity
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							onClick: book.toggleFreeze,
							children: book.frozen ? "Resume tape" : "Freeze tape"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							onClick: () => book.injectCrc(book.selected[0] ?? "AAPL"),
							children: "Bad CRC"
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhaseRail, {
						phase: book.phase,
						timings: book.result?.timings
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-border bg-card px-4 pt-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-medium",
								children: "Market"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: "Session prints. Covariance is Ledoit–Wolf shrunk when you run."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-mono text-xs text-muted-foreground tabular-nums",
								children: book.frozen ? "Frozen" : "Live"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2",
							children: book.selected.map((symbol) => {
								const asset = UNIVERSE.find((item) => item.symbol === symbol);
								const series = book.history[symbol] ?? [];
								const price = series.at(-1) ?? 0;
								const fault = book.crcFault?.symbol === symbol;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-[minmax(0,1fr)_6.5rem] items-center gap-3 border-b border-border py-3 last:border-b-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-baseline gap-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-mono text-sm",
														children: symbol
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "truncate text-xs text-muted-foreground",
														children: asset?.name
													}),
													fault ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs text-destructive",
														children: "Dropped"
													}) : null
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 font-mono text-sm tabular-nums",
												children: px(price)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-muted-foreground tabular-nums",
												children: ["realized ", pct(realizedVol(series), 1)]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Spark, { values: series })]
								}, symbol);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-border bg-card p-4",
						"aria-live": "polite",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-medium",
								children: "Guardrails"
							}),
							!book.result && !book.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm text-muted-foreground",
								children: "Run the book to encode a QUBO, read a bitstring, and see whether the orders clear."
							}) : null,
							book.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm text-destructive",
								children: book.error
							}) : null,
							book.result ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm",
										children: book.result.verdict.passed ? "Orders released on paper." : "Nothing released."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 font-mono text-xs text-muted-foreground tabular-nums",
										children: [
											book.result.problem.id,
											" · target ",
											usd(book.result.verdict.targetNotional),
											" · vol",
											" ",
											pct(book.result.verdict.volatility, 1),
											" · cash left ",
											usd(book.result.verdict.endingCash)
										]
									}),
									book.estop ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-xs text-muted-foreground",
										children: "Hold is latched. This is the last paper run."
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-3 flex flex-col gap-2",
										children: book.result.verdict.vetoes.map((code) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
											className: "text-sm",
											children: vetoText(code)
										}, code))
									}),
									book.result.verdict.weights.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-4 flex flex-col gap-3",
										children: book.result.verdict.weights.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-baseline justify-between gap-3 text-sm",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono",
												children: [row.symbol, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-muted-foreground",
													children: [
														" · ",
														row.lots,
														" lot",
														row.lots === 1 ? "" : "s"
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono tabular-nums text-muted-foreground",
												children: pct(row.weight)
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1 h-1.5 rounded-full bg-muted",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-full rounded-full bg-primary",
												style: { width: `${Math.min(100, row.weight * 100)}%` }
											})
										})] }, row.symbol))
									}) : null
								]
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-border bg-card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-medium",
								children: "Orders"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: book.result && !book.result.verdict.passed ? "Preview only. The batch did not leave." : "Limit is 25 bps through the session price. Sells sit above buys."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex flex-col gap-2",
								children: [
									(book.result?.verdict.passed ? book.result.verdict.orders : book.result?.verdict.previewOrders ?? []).map((order) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
										className: "rounded-md border border-border px-3 py-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-baseline justify-between gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-sm",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: cn("mr-2 inline-block size-1.5 rounded-full align-middle", order.side === "SELL" ? "bg-destructive" : "bg-go"),
														"aria-hidden": "true"
													}),
													order.side,
													" ",
													order.lots,
													" ",
													order.symbol
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-mono text-sm tabular-nums",
												children: px(order.limit)
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 font-mono text-xs text-muted-foreground tabular-nums",
											children: [
												order.id,
												" · ref ",
												px(order.ref),
												" · crc ",
												hex32(order.crc)
											]
										})]
									}, order.id)),
									book.result && book.result.verdict.previewOrders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground",
										children: "No lot changes survived the filters."
									}) : null,
									!book.result ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground",
										children: "No batch yet."
									}) : null
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 xl:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-2xl border border-border bg-card p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-sm font-medium",
									children: "Parity"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-muted-foreground",
									children: "QAOA against full enumeration. The mark is the 3% gate. Continuous can sit below zero because it is allowed to take fractions."
								}),
								book.result ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
									gap: book.result.benchmark.qaoaGapPct,
									pass: book.result.benchmark.parityPassed
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "mt-4 w-full text-left text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
										className: "text-xs text-muted-foreground",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "py-2 font-medium",
												children: "Solver"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "py-2 text-right font-medium",
												children: "Gap"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "py-2 text-right font-medium",
												children: "ms"
											})
										] })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: book.result.benchmark.rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "border-t border-border",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
												className: "py-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "block",
													children: row.label
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "block text-xs text-muted-foreground",
													children: row.detail
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "py-2 text-right font-mono tabular-nums",
												children: signedPctPoints(row.gapPct)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "py-2 text-right font-mono tabular-nums",
												children: row.latencyMs.toFixed(0)
											})
										]
									}, row.id)) })]
								})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-sm text-muted-foreground",
									children: "The gate scores after a run."
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-2xl border border-border bg-card p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-sm font-medium",
									children: "Readout"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-muted-foreground",
									children: book.result ? `${book.result.executed.backend} · overlap ${pct(book.result.executed.overlap, 1)} · depth ${book.result.executed.depth} · ${book.result.executed.cnots} CNOTs` : "Shot histogram of the variational state."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 flex flex-col gap-3",
									children: [book.result?.executed.candidates.map((candidate) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-baseline justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-mono text-sm",
											children: namesFor(candidate.lots, symbols) || "Flat"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-mono text-xs tabular-nums text-muted-foreground",
											children: [
												candidate.feasible ? "fits" : "over",
												" · ",
												pct(candidate.probability, 1)
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 h-1.5 rounded-full bg-muted",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-full rounded-full bg-foreground",
											style: { width: `${Math.min(100, candidate.probability * 100)}%` }
										})
									})] }, candidate.bitstring + candidate.energy)), !book.result ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground",
										children: "No bitstrings yet."
									}) : null]
								}),
								book.result ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
									className: "mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "Penalty λ",
											value: book.result.problem.lambda.toFixed(3)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "Condition",
											value: book.result.problem.condition.toFixed(1)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "Shrinkage",
											value: book.result.problem.shrinkage.toFixed(2)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
											label: "CRC",
											value: hex32(book.result.problem.crc)
										})
									]
								}) : null
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-border bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-baseline justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-medium",
								children: "Software bus"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-mono text-xs text-muted-foreground",
								children: ["seq ", book.seq]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "mt-3 flex flex-col",
							children: book.bus.map((frame) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "border-t border-border py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-mono text-xs text-muted-foreground tabular-nums",
									children: [
										String(frame.seq).padStart(4, "0"),
										" · ",
										frame.time,
										" UTC · ",
										frame.channel,
										" · ",
										frame.crc
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-sm break-words",
									children: [
										frame.event,
										" · ",
										frame.summary
									]
								})]
							}, frame.seq))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "rounded-2xl border border-border bg-card p-4 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
							className: "cursor-pointer text-sm font-medium",
							children: "How a run is built"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-col gap-2 text-sm text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The tape keeps a window of session prints. Covariance is Ledoit–Wolf shrunk. Expected return is mostly each name’s long-run drift, because a short window cannot support a raw average." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Lot choices become a QUBO. Prices are scaled by cash so the budget penalty and the return terms share one unit; a bitstring fits in that encoding exactly when the dollar book fits the cash." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "QAOA is a layered cost-and-mixer circuit, optimized on the CVaR of the lowest quarter of the distribution, then sampled. Exact mode enumerates every combination." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Guardrails can veto a stale link, a latched hold, a broken budget, a heavy single name, volatility, or cash after sells. Surviving orders are sells, then buys, each with a CRC." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This is a paper book. It is not a brokerage and not advice." })
							]
						})]
					})
				]
			})]
		})]
	});
}
function namesFor(lots, symbols) {
	return lots.map((lot, index) => lot ? symbols[index] : null).filter((symbol) => Boolean(symbol)).join(" ");
}
function Status({ ok, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn("size-1.5 rounded-full", ok ? "bg-go" : "bg-destructive"),
			"aria-hidden": "true"
		}), label]
	});
}
function Field({ label, value, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-1 flex items-baseline justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-sm tabular-nums",
				children: value
			})]
		}), children]
	});
}
function Segmented({ value, options, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-2 grid gap-1 rounded-md bg-muted p-1",
		style: { gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` },
		children: options.map((option) => {
			const on = option.value === value;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-pressed": on,
				onClick: () => onChange(option.value),
				className: cn("min-h-11 rounded-sm px-1 text-xs font-medium transition-[background-color,color] duration-150 sm:text-sm", on ? "bg-background text-foreground" : "text-muted-foreground"),
				children: option.label
			}, String(option.value));
		})
	});
}
function PhaseRail({ phase, timings }) {
	const active = PHASES.map((item) => item.id).indexOf(phase);
	const settled = phase === "done";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "grid grid-cols-5 gap-2",
		children: PHASES.map((item, index) => {
			const done = settled || active > index && phase !== "idle" && phase !== "error";
			const current = phase === item.id;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: cn("h-0.5 rounded-full", done || current ? "bg-primary" : "bg-border") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: cn("mt-2 truncate text-xs", current || done ? "text-foreground" : "text-muted-foreground"),
						children: item.label
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-xs tabular-nums text-muted-foreground",
						children: timings ? timings[item.id] < 10 ? timings[item.id].toFixed(1) : timings[item.id].toFixed(0) : current ? "…" : ""
					})
				]
			}, item.id);
		})
	});
}
function Meter({ gap, pass }) {
	const width = Math.max(2, Math.min(100, gap / 12 * 100));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-baseline justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-sm tabular-nums",
				children: signedPctPoints(gap)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: pass ? "Inside the gate" : "Outside the gate"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative mt-2 h-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-x-0 top-1 h-1.5 rounded-full bg-muted",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: cn("h-full rounded-full", pass ? "bg-go" : "bg-destructive"),
					style: { width: `${width}%` }
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute top-0 h-3 w-px bg-foreground",
				style: { left: "25%" }
			})]
		})]
	});
}
function Fact({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-xs text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "truncate font-mono text-sm tabular-nums",
			children: value
		})]
	});
}
function Spark({ values }) {
	if (values.length < 2) return null;
	const width = 112;
	const height = 32;
	const min = Math.min(...values);
	const span = Math.max(...values) - min || 1;
	const d = values.map((value, index) => {
		const x = index / (values.length - 1) * width;
		const y = 30 - (value - min) / span * 28;
		return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
	}).join(" ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: `0 0 ${width} ${height}`,
		className: "h-8 w-full text-foreground",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d,
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.5",
			vectorEffect: "non-scaling-stroke"
		})
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Console, {});
}
export { Home as component };
