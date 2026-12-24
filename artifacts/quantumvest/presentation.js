const pptxgen = require("pptxgenjs");
const pres = new pptxgen();
pres.defineLayout({ name: "WIDE", width: 13.333, height: 7.5 });
pres.layout = "WIDE";
pres.title = "QuantumVest — Project 22";
pres.author = "Prajwal";
pres.subject = "Multi-objective portfolio QAOA study for the 1M1B quantum internship";

const C = {
  bg: "07111F",
  card: "102033",
  card2: "16324A",
  line: "23415F",
  cyan: "5EE0FF",
  violet: "C4B5FD",
  white: "F4F7FB",
  muted: "B7C6D6",
  green: "5EE0A8",
  orange: "F0A05A",
  ink: "07111F",
};
const FONT = "Liberation Sans";
const MONO = "Liberation Mono";
const FIG = "/workspace/artifacts/quantumvest/figures";

function slide() {
  const s = pres.addSlide();
  s.background = { color: C.bg };
  return s;
}
function kicker(s, text) {
  s.addText(text, {
    x: 0.5, y: 0.28, w: 12.3, h: 0.24,
    fontFace: FONT, fontSize: 11, color: C.cyan, margin: 0, charSpacing: 1.2,
  });
}
function title(s, text, y = 0.52, h = 0.46) {
  s.addText(text, {
    x: 0.5, y, w: 12.3, h,
    fontFace: FONT, fontSize: 26, color: C.white, margin: 0, bold: true,
  });
}
function footer(s, n) {
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.5, y: 7.12, w: 12.33, h: 0.015,
    fill: { color: C.line }, line: { type: "none" },
  });
  s.addText("QUANTUMVEST   ·   PROJECT 22   ·   PRAJWAL", {
    x: 0.5, y: 7.18, w: 9.2, h: 0.22,
    fontFace: FONT, fontSize: 10, color: C.muted, margin: 0,
  });
  s.addText(String(n).padStart(2, "0") + "  /  25", {
    x: 10.2, y: 7.18, w: 2.63, h: 0.22,
    fontFace: FONT, fontSize: 10, color: C.muted, align: "right", margin: 0,
  });
}
function card(s, x, y, w, h) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h,
    fill: { color: C.card }, line: { color: C.line, width: 1 }, rectRadius: 0.08,
  });
}
function body(s, text, x, y, w, h, size = 15) {
  s.addText(text, {
    x, y, w, h,
    fontFace: FONT, fontSize: size, color: C.white, margin: 0,
  });
}
function muted(s, text, x, y, w, h, size = 13) {
  s.addText(text, {
    x, y, w, h,
    fontFace: FONT, fontSize: size, color: C.muted, margin: 0,
  });
}

function s01() {
  const s = slide();
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 0.12, h: 7.5, fill: { color: C.cyan }, line: { type: "none" },
  });
  s.addText("1M1B  QUANTUM COMPUTING VIRTUAL INTERNSHIP", {
    x: 0.7, y: 0.48, w: 8, h: 0.24,
    fontFace: FONT, fontSize: 12, color: C.cyan, margin: 0, charSpacing: 1.1,
  });
  s.addText("QUANTUMVEST", {
    x: 0.68, y: 0.9, w: 8.2, h: 0.78,
    fontFace: FONT, fontSize: 48, color: C.white, margin: 0, bold: true,
  });
  s.addText("Dynamic multi-objective financial portfolio optimization with hybrid QAOA, an exact classical check, and a noise-sensitivity study.", {
    x: 0.7, y: 1.82, w: 7.6, h: 0.85,
    fontFace: FONT, fontSize: 18, color: C.muted, margin: 0,
  });
  const facts = [
    ["Intern", "Prajwal"],
    ["College", "Amity University Bengaluru"],
    ["Course", "B.Tech Computer Science and Engineering"],
    ["Batch", "2023–2027"],
    ["Handbook", "Project 22  ·  Intermediate"],
    ["Date", "December 2026"],
  ];
  facts.forEach((row, i) => {
    const y = 3.0 + i * 0.42;
    s.addText(row[0], { x: 0.7, y, w: 1.7, h: 0.32, fontFace: FONT, fontSize: 13, color: C.cyan, margin: 0 });
    s.addText(row[1], { x: 2.5, y, w: 5.6, h: 0.32, fontFace: FONT, fontSize: 15, color: C.white, margin: 0 });
  });
  card(s, 8.7, 0.7, 4.1, 5.85);
  const stats = [
    ["6", "Assets in the study"],
    ["3", "Names required in each book"],
    ["64", "Binary portfolios, listed exactly"],
    ["20", "Books that meet the budget"],
    ["11", "Risk weights from 0 to 1"],
  ];
  stats.forEach((row, i) => {
    const y = 0.95 + i * 0.95;
    s.addText(row[0], { x: 8.95, y, w: 3.6, h: 0.42, fontFace: FONT, fontSize: 26, color: C.cyan, margin: 0, bold: true });
    s.addText(row[1], { x: 8.95, y: y + 0.4, w: 3.6, h: 0.3, fontFace: FONT, fontSize: 13, color: C.muted, margin: 0 });
  });
  footer(s, 1);
}

function s02() {
  const s = slide();
  kicker(s, "PROJECT OVERVIEW   ·   LEVEL AND DOMAIN");
  title(s, "A hybrid study of a small, exact portfolio problem");
  muted(s, "QuantumVest turns a yes-or-no asset choice into a cost Hamiltonian, trains a shallow QAOA circuit, and checks every answer against the full list of 64 portfolios.", 0.5, 1.08, 12.3, 0.62, 15);
  const items = [
    ["01", "Financial statistics", "Synthetic daily prices become an annualized return vector and a covariance matrix."],
    ["02", "Quantum optimization", "The choice of assets is a QUBO, then an Ising Hamiltonian on six qubits."],
    ["03", "Classical benchmark", "All 20 legal books are scored for return, volatility, and Sharpe ratio."],
    ["04", "What the run can show", "Depth, shot count, and a simple noise mixture change the measured distribution."],
  ];
  items.forEach((item, i) => {
    const x = 0.5 + (i % 4) * 3.2;
    const y = 1.95;
    card(s, x, y, 3.02, 3.35);
    s.addText(item[0], { x: x + 0.2, y: y + 0.25, w: 2.6, h: 0.36, fontFace: FONT, fontSize: 18, color: C.violet, margin: 0, bold: true });
    s.addText(item[1], { x: x + 0.2, y: y + 0.75, w: 2.6, h: 0.7, fontFace: FONT, fontSize: 16, color: C.white, margin: 0, bold: true });
    s.addText(item[2], { x: x + 0.2, y: y + 1.6, w: 2.6, h: 1.4, fontFace: FONT, fontSize: 13, color: C.muted, margin: 0 });
  });
  muted(s, "Intermediate project in quantum finance. Figures come from one seeded run of experiment.py, not from a live trading system.", 0.5, 5.55, 12.3, 0.4, 14);
  footer(s, 2);
}

function s03() {
  const s = slide();
  kicker(s, "03   ·   PROBLEM STATEMENT");
  title(s, "Return and risk do not share a winner");
  card(s, 0.5, 1.25, 8.15, 5.5);
  s.addText("An investor who must hold a fixed number of assets is solving two arguments at once: which names have paid, and which names move together. The highest historical means are not automatically a diversified book. A hard cardinality rule — exactly three names out of six — makes the legal set finite but already large enough to hide a bad combination.\n\nQuantumVest encodes that rule as a penalty in a cost function and asks a QAOA circuit for low-cost bitstrings. The six-asset case is deliberately small. Every legal book can be listed on a laptop, so the quantum sample can be graded instead of trusted. Nothing in this study says that a classical optimizer is obsolete, or that a quantum processor is already the better portfolio tool.", {
    x: 0.75, y: 1.5, w: 7.65, h: 5.0,
    fontFace: FONT, fontSize: 16, color: C.white, margin: 0,
  });
  card(s, 8.85, 1.25, 3.98, 5.5);
  s.addText("THE CHOICE", { x: 9.1, y: 1.5, w: 3.5, h: 0.28, fontFace: FONT, fontSize: 12, color: C.cyan, margin: 0 });
  ["AAPL", "GOOGL", "JPM", "JNJ", "XOM", "PG"].forEach((name, i) => {
    const on = ["AAPL", "JNJ", "PG"].includes(name);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 9.1, y: 2.0 + i * 0.62, w: 3.48, h: 0.5,
      fill: { color: on ? "123D4A" : "0C1A2C" },
      line: { color: on ? "1F6F86" : C.line, width: 1 },
      rectRadius: 0.06,
    });
    s.addText(on ? name + "    selected" : name, {
      x: 9.28, y: 2.08 + i * 0.62, w: 3.15, h: 0.34,
      fontFace: FONT, fontSize: 14, color: on ? C.cyan : C.muted, margin: 0,
    });
  });
  footer(s, 3);
}

function s04() {
  const s = slide();
  kicker(s, "WHY THE DISCRETE PROBLEM GROWS");
  title(s, "Six assets are enumerable. Fifty are not.");
  muted(s, "Binary combinations are 2^n. Legal fixed-size books are the binomial count C(n, B). The counts below were computed, not copied from memory.", 0.5, 1.08, 12.3, 0.45, 15);
  const header = ["Assets", "Selected", "Legal books", "All bitstrings"].map((t) => ({
    text: t, options: { fill: { color: C.card2 }, color: C.cyan, bold: true, align: "center" },
  }));
  const raw = [
    ["6", "3", "20", "64"],
    ["10", "5", "252", "1,024"],
    ["20", "10", "184,756", "1.05 million"],
    ["30", "15", "155,117,520", "1.07 billion"],
    ["50", "25", "1.26 × 10¹⁴", "1.13 × 10¹⁵"],
  ];
  const rows = [header, ...raw.map((r) => r.map((t) => ({
    text: t, options: { fill: { color: C.card }, color: C.white, align: "center" },
  })))];
  s.addTable(rows, {
    x: 0.5, y: 1.7, w: 12.33, h: 3.5,
    colW: [3.08, 3.08, 3.08, 3.09],
    border: [{ pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }],
    fontFace: FONT, fontSize: 16, color: C.white, valign: "middle",
  });
  card(s, 0.5, 5.45, 12.33, 1.4);
  s.addText("This submission stays on the first row. Exact enumeration is the ground truth there. The later rows are only a scale argument: a general cardinality-constrained quadratic problem becomes a heavy search long before a six-qubit demonstration can speak about advantage.", {
    x: 0.75, y: 5.7, w: 11.85, h: 0.95,
    fontFace: FONT, fontSize: 15, color: C.white, margin: 0,
  });
  footer(s, 4);
}

function s05() {
  const s = slide();
  kicker(s, "05   ·   OBJECTIVES");
  title(s, "What the study is trying to measure");
  const goals = [
    ["Estimate return", "Annualize the sample mean of daily simple returns."],
    ["Estimate risk", "Annualize the sample covariance of those returns."],
    ["Hold the budget", "Penalize every bitstring that does not contain exactly three 1s."],
    ["Sweep preference", "Move a weight w from pure return toward pure variance."],
    ["Grade QAOA", "Compare sampled books with the exact minimum of the same cost."],
    ["Separate Sharpe", "Rank legal books by Sharpe after the sweep. Do not assume w = 0.5 is that book."],
    ["Stress the circuit", "Repeat at depths 1, 2, and 3, and under a declared noise mixture."],
    ["Stay reproducible", "One seed, one script, saved figures and a JSON record."],
  ];
  goals.forEach((g, i) => {
    const x = 0.5 + (i % 2) * 6.4;
    const y = 1.25 + Math.floor(i / 2) * 1.35;
    card(s, x, y, 6.15, 1.22);
    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 0.08, h: 1.22, fill: { color: i < 4 ? C.cyan : C.violet }, line: { type: "none" },
    });
    s.addText(g[0], { x: x + 0.28, y: y + 0.16, w: 5.65, h: 0.32, fontFace: FONT, fontSize: 16, color: C.white, margin: 0, bold: true });
    s.addText(g[1], { x: x + 0.28, y: y + 0.54, w: 5.65, h: 0.5, fontFace: FONT, fontSize: 13, color: C.muted, margin: 0 });
  });
  footer(s, 5);
}

function s06() {
  const s = slide();
  kicker(s, "WHO IT IS FOR");
  title(s, "A teaching instrument, not a brokerage");
  const users = [
    ["Students", "See a financial question become qubits, phases, and a bitstring."],
    ["Researchers", "Compare a variational sample with a complete classical list."],
    ["Analysts", "Read return, volatility, and Sharpe on the same legal books."],
    ["Developers", "Inspect an Ising encoder and a statevector training loop."],
  ];
  users.forEach((u, i) => {
    const y = 1.25 + i * 1.05;
    card(s, 0.5, y, 7.7, 0.95);
    s.addText(u[0], { x: 0.75, y: y + 0.14, w: 7.2, h: 0.28, fontFace: FONT, fontSize: 16, color: C.white, margin: 0, bold: true });
    s.addText(u[1], { x: 0.75, y: y + 0.46, w: 7.2, h: 0.34, fontFace: FONT, fontSize: 14, color: C.muted, margin: 0 });
  });
  card(s, 8.45, 1.25, 4.38, 4.2);
  s.addText("USEFUL FOR", { x: 8.7, y: 1.5, w: 3.9, h: 0.28, fontFace: FONT, fontSize: 12, color: C.green, margin: 0 });
  s.addText("Explaining diversification, showing a constraint in the Hamiltonian, and rehearsing how a hybrid loop is checked.", {
    x: 8.7, y: 1.95, w: 3.9, h: 1.5, fontFace: FONT, fontSize: 15, color: C.white, margin: 0,
  });
  s.addText("NOT FOR", { x: 8.7, y: 3.55, w: 3.9, h: 0.28, fontFace: FONT, fontSize: 12, color: C.orange, margin: 0 });
  s.addText("Placing trades, promising a Sharpe ratio, or claiming that quantum hardware beat a classical solver.", {
    x: 8.7, y: 3.95, w: 3.9, h: 1.2, fontFace: FONT, fontSize: 15, color: C.white, margin: 0,
  });
  footer(s, 6);
}

function s07() {
  const s = slide();
  kicker(s, "06   ·   TOOLS AND TECHNOLOGIES");
  title(s, "Only the stack that actually ran");
  const used = [
    ["Python 3", "Experiment script and the archived engine"],
    ["NumPy 2.2.6", "Prices, covariance, statevector, bit enumeration"],
    ["SciPy 1.15.3", "COBYLA on the QAOA angles"],
    ["Matplotlib 3.10.9", "Every chart in this deck"],
  ];
  used.forEach((row, i) => {
    const y = 1.25 + i * 0.85;
    card(s, 0.5, y, 7.5, 0.75);
    s.addText(row[0], { x: 0.75, y: y + 0.18, w: 2.6, h: 0.4, fontFace: FONT, fontSize: 16, color: C.cyan, margin: 0, bold: true });
    s.addText(row[1], { x: 3.4, y: y + 0.18, w: 4.35, h: 0.4, fontFace: FONT, fontSize: 14, color: C.white, margin: 0 });
  });
  card(s, 8.25, 1.25, 4.58, 4.55);
  s.addText("NOT IN THIS RUN", { x: 8.5, y: 1.5, w: 4.1, h: 0.28, fontFace: FONT, fontSize: 12, color: C.orange, margin: 0 });
  s.addText("Qiskit, Qiskit Aer, yfinance, Streamlit, and a live price API were not imported. The circuit is a NumPy statevector with the same RX mixer as the archived solver. Noise is a classical mixture applied to the probability vector, not a device noise model.", {
    x: 8.5, y: 1.95, w: 4.1, h: 2.5, fontFace: FONT, fontSize: 14, color: C.white, margin: 0,
  });
  s.addText("Versions were read from the environment that executed the script.", {
    x: 8.5, y: 4.7, w: 4.1, h: 0.75, fontFace: FONT, fontSize: 13, color: C.muted, margin: 0,
  });
  footer(s, 7);
}

function s08() {
  const s = slide();
  kicker(s, "07   ·   METHODOLOGY");
  title(s, "Path from prices to a checked bitstring");
  const steps = [
    ["1", "Seed", "GBM prices"],
    ["2", "Statistics", "μ and Σ"],
    ["3", "Scale", "Ranges on legal books"],
    ["4", "QUBO", "Risk, return, penalty"],
    ["5", "Ising", "h, J, offset"],
    ["6", "QAOA", "γ, β, depth p"],
    ["7", "COBYLA", "Expected energy"],
    ["8", "Sample", "4,096 shots"],
    ["9", "Filter", "Exactly three 1s"],
    ["10", "Exact list", "All 64 energies"],
  ];
  steps.forEach((st, i) => {
    const x = 0.5 + (i % 5) * 2.55;
    const y = 1.3 + Math.floor(i / 5) * 2.15;
    card(s, x, y, 2.4, 1.95);
    s.addText(st[0], { x: x + 0.16, y: y + 0.16, w: 2.05, h: 0.36, fontFace: FONT, fontSize: 18, color: C.cyan, margin: 0, bold: true });
    s.addText(st[1], { x: x + 0.16, y: y + 0.58, w: 2.05, h: 0.36, fontFace: FONT, fontSize: 15, color: C.white, margin: 0, bold: true });
    s.addText(st[2], { x: x + 0.16, y: y + 1.05, w: 2.05, h: 0.6, fontFace: FONT, fontSize: 13, color: C.muted, margin: 0 });
  });
  muted(s, "COBYLA writes new γ and β and the state is prepared again. The exact list is a parallel branch, not an input to the circuit.", 0.5, 5.7, 12.3, 0.55, 14);
  footer(s, 8);
}

function s09() {
  const s = slide();
  kicker(s, "ARCHIVE ENGINE AND THIS STUDY");
  title(s, "Two formulations. Do not merge their numbers.");
  card(s, 0.5, 1.25, 6.15, 5.45);
  s.addText("IN THE SUBMITTED ARCHIVE", { x: 0.75, y: 1.48, w: 5.7, h: 0.28, fontFace: FONT, fontSize: 12, color: C.violet, margin: 0 });
  s.addText("qubo_encoder.py builds a dollar-budget Markowitz QUBO:\nE(x) = q x^T Sigma x − mu^T x + lambda (c·x − B)^2\n\nhybrid_solver.py trains a statevector QAOA or a CVaR shot objective, with an RX mixer, and falls back to annealing past 14 qubits.\n\nbenchmarking.py enumerates the same QUBO and applies a 3% parity gate.\n\nmain.py exposes that pipeline behind FastAPI, with an E-STOP latch and CRC-tagged telemetry.", {
    x: 0.75, y: 1.9, w: 5.65, h: 4.4, fontFace: FONT, fontSize: 14, color: C.white, margin: 0,
  });
  card(s, 6.85, 1.25, 6.0, 5.45);
  s.addText("NUMBERS IN THIS DECK", { x: 7.1, y: 1.48, w: 5.5, h: 0.28, fontFace: FONT, fontSize: 12, color: C.cyan, margin: 0 });
  s.addText("experiment.py uses a different constraint: exactly three assets, then equal weights.\n\nIt sweeps w, records Pareto and Sharpe, and saves the charts.\n\nThe Ising substitution x = (1 − z) / 2 and the RX mixer are the same ideas as the archive. The objective is not.\n\nA dollar cost and a cardinality penalty are not interchangeable. Tables later in the deck belong only to the cardinality run.", {
    x: 7.1, y: 1.9, w: 5.5, h: 4.4, fontFace: FONT, fontSize: 14, color: C.white, margin: 0,
  });
  footer(s, 9);
}

function s10() {
  const s = slide();
  kicker(s, "DATASET");
  title(s, "Synthetic year, fixed seed, familiar labels");
  s.addImage({ path: FIG + "/prices.png", x: 0.45, y: 1.2, w: 7.4, h: 3.7 });
  card(s, 8.05, 1.25, 4.78, 5.45);
  const lines = [
    ["Labels", "AAPL, GOOGL, JPM, JNJ, XOM, PG"],
    ["Path", "Geometric Brownian motion"],
    ["Length", "252 steps, start price 100"],
    ["Seed", "42"],
    ["Qubits", "6, one per name"],
    ["Legal books", "C(6, 3) = 20"],
  ];
  lines.forEach((row, i) => {
    const y = 1.5 + i * 0.7;
    s.addText(row[0], { x: 8.3, y, w: 4.3, h: 0.22, fontFace: FONT, fontSize: 12, color: C.cyan, margin: 0 });
    s.addText(row[1], { x: 8.3, y: y + 0.24, w: 4.3, h: 0.32, fontFace: FONT, fontSize: 14, color: C.white, margin: 0 });
  });
  muted(s, "These are not historical closes. The ticker labels only keep the sectors recognizable. Sample means later diverge from the generating drifts.", 0.5, 5.15, 7.3, 0.9, 14);
  footer(s, 10);
}

function s11() {
  const s = slide();
  kicker(s, "PREPROCESSING");
  title(s, "Prices become an equal-weight book");
  const formulas = [
    ["Daily simple return", "rₜ = (Pₜ − Pₜ₋₁) / Pₜ₋₁"],
    ["Annualized mean", "μ = 252 × mean(r)"],
    ["Annualized covariance", "Σ = 252 × Cov(r)"],
    ["Equal-weight book", "w = x / 3, only if exactly three names are on"],
    ["Reported return and risk", "R = mu·w     sigma = sqrt(w^T Sigma w)"],
    ["Sharpe, rf = 2%", "(R − 0.02) / σ"],
  ];
  formulas.forEach((row, i) => {
    const y = 1.2 + i * 0.72;
    s.addText(row[0], { x: 0.5, y, w: 3.5, h: 0.55, fontFace: FONT, fontSize: 14, color: C.muted, margin: 0 });
    s.addText(row[1], { x: 4.1, y, w: 4.3, h: 0.55, fontFace: MONO, fontSize: 14, color: C.white, margin: 0 });
  });
  s.addImage({ path: FIG + "/returns.png", x: 8.45, y: 1.25, w: 4.4, h: 2.34 });
  s.addImage({ path: FIG + "/correlation.png", x: 8.55, y: 3.7, w: 4.2, h: 3.05 });
  footer(s, 11);
}

function s12() {
  const s = slide();
  kicker(s, "QUBO");
  title(s, "Three terms, one binary vector");
  card(s, 0.5, 1.2, 12.33, 1.35);
  s.addText("C(x) = w · Ṽ(x) − (1 − w) · R̃(x) + 2 · (Σ xᵢ − 3)²", {
    x: 0.75, y: 1.45, w: 11.8, h: 0.45, fontFace: MONO, fontSize: 18, color: C.cyan, margin: 0,
  });
  s.addText("V and R here are the raw quadratic and linear forms, each divided by its range on the 20 legal books.", {
    x: 0.75, y: 1.98, w: 11.8, h: 0.35, fontFace: FONT, fontSize: 14, color: C.muted, margin: 0,
  });
  const cols = [
    ["Risk", "w · xᵀΣx, after scaling. Larger w punishes variance."],
    ["Return", "Minus (1 − w) times scaled μᵀx. The minus sign makes high return a low cost."],
    ["Penalty", "A = 2. Zero only when exactly three assets are on. A miss costs 2, 8, or 18."],
  ];
  cols.forEach((col, i) => {
    const x = 0.5 + i * 4.2;
    card(s, x, 2.75, 4.0, 2.15);
    s.addText(col[0], { x: x + 0.22, y: 2.95, w: 3.55, h: 0.35, fontFace: FONT, fontSize: 16, color: C.white, margin: 0, bold: true });
    s.addText(col[1], { x: x + 0.22, y: 3.4, w: 3.55, h: 1.2, fontFace: FONT, fontSize: 14, color: C.muted, margin: 0 });
  });
  muted(s, "w = 0 prefers return. w = 1 prefers variance. w = 0.5 balances the scaled terms. It is not defined to be the maximum-Sharpe portfolio. At w = 0.5 the QUBO diagonal sits between −10.21 and −9.73, because the penalty’s (1 − 2B) term dominates.", 0.5, 5.15, 12.3, 1.15, 14);
  footer(s, 12);
}

function s13() {
  const s = slide();
  kicker(s, "ISING HAMILTONIAN");
  title(s, "The same cost, written with Pauli Z");
  card(s, 0.5, 1.2, 12.33, 1.15);
  s.addText("x_i = (1 − Z_i) / 2          H = c I + sum h_i Z_i + sum J_ij Z_i Z_j", {
    x: 0.75, y: 1.48, w: 11.8, h: 0.55, fontFace: MONO, fontSize: 18, color: C.cyan, margin: 0,
  });
  const header = ["Asset", "hᵢ at w = 0.5"].map((t) => ({
    text: t, options: { fill: { color: C.card2 }, color: C.cyan, bold: true, align: "center" },
  }));
  const hs = [
    ["AAPL", "−0.124"], ["GOOGL", "−0.223"], ["JPM", "−0.121"],
    ["JNJ", "+0.076"], ["XOM", "−0.084"], ["PG", "−0.032"],
  ];
  const rows = [header, ...hs.map((r) => r.map((t) => ({
    text: t, options: { fill: { color: C.card }, color: C.white, align: "center" },
  })))];
  s.addTable(rows, {
    x: 0.5, y: 2.6, w: 6.3, h: 3.9,
    colW: [3.15, 3.15],
    border: [{ pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }],
    fontFace: FONT, fontSize: 14, valign: "middle",
  });
  card(s, 7.05, 2.6, 5.78, 3.9);
  s.addText("CHECK", { x: 7.3, y: 2.85, w: 5.3, h: 0.28, fontFace: FONT, fontSize: 12, color: C.green, margin: 0 });
  s.addText("On all 64 bitstrings, the QUBO energy and the Ising energy differed by at most 7e-15.\n\nPairwise J_ij carries both the covariance and the penalty, so the interaction graph is complete: 15 edges.\n\nThe constant c shifts every energy and does not change which bitstring wins.", {
    x: 7.3, y: 3.3, w: 5.25, h: 2.85, fontFace: FONT, fontSize: 15, color: C.white, margin: 0,
  });
  footer(s, 13);
}

function s14() {
  const s = slide();
  kicker(s, "05   ·   QUANTUM CONCEPTS USED");
  title(s, "What the circuit is actually doing");
  const items = [
    ["Qubit", "One wire per asset. |0⟩ leaves it out. |1⟩ puts it in."],
    ["Basis state", "100101 means AAPL, JNJ, and PG. The left bit is asset 0."],
    ["Start state", "A Hadamard on every wire. This is a uniform superposition, not a solved portfolio."],
    ["Phase", "RZ and RZZ write the cost into phases. Alone, they do not change measurement probabilities."],
    ["Mixer", "RX interferes those phases so the probabilities can move."],
    ["Measurement", "A shot is one classical bitstring. 4,096 shots estimate the distribution."],
    ["Hybrid loop", "The quantum state proposes an energy. COBYLA, a classical optimizer, edits γ and β."],
    ["Post-selection", "Drop shots whose bits do not sum to 3. Illegal books never enter the ranking."],
  ];
  items.forEach((item, i) => {
    const x = 0.5 + (i % 4) * 3.2;
    const y = 1.22 + Math.floor(i / 4) * 2.7;
    card(s, x, y, 3.05, 2.5);
    s.addText(item[0], { x: x + 0.18, y: y + 0.2, w: 2.7, h: 0.55, fontFace: FONT, fontSize: 16, color: C.cyan, margin: 0, bold: true });
    s.addText(item[1], { x: x + 0.18, y: y + 0.85, w: 2.7, h: 1.4, fontFace: FONT, fontSize: 13, color: C.white, margin: 0 });
  });
  footer(s, 14);
}

function s15() {
  const s = slide();
  kicker(s, "QAOA AND THE CLASSICAL LOOP");
  title(s, "Prepare, phase, mix, then let COBYLA steer");
  const steps = [
    "Put every qubit in superposition.",
    "Apply U(γ) = exp(−i γ H) from the diagonal cost.",
    "Apply U(β) = exp(−i β Σ X) as an RX mixer.",
    "Repeat for p layers. The featured sweep uses p = 2.",
    "Read the expected energy from the exact statevector.",
    "COBYLA updates the four angles. Later weights start near the previous solution.",
    "Measure 4,096 shots from the trained probabilities.",
    "Keep the lowest-cost shot that has exactly three 1s.",
  ];
  steps.forEach((text, i) => {
    const y = 1.2 + i * 0.62;
    s.addText(String(i + 1).padStart(2, "0"), {
      x: 0.5, y, w: 0.55, h: 0.42, fontFace: FONT, fontSize: 14, color: C.violet, margin: 0, bold: true,
    });
    s.addText(text, {
      x: 1.15, y, w: 6.15, h: 0.5, fontFace: FONT, fontSize: 14, color: C.white, margin: 0,
    });
  });
  s.addImage({ path: FIG + "/convergence.png", x: 7.5, y: 1.25, w: 5.35, h: 2.76 });
  card(s, 7.5, 4.2, 5.35, 2.45);
  s.addText("Training uses the exact expectation, so the curve is not shot noise. The dashed line is the true minimum of this Hamiltonian. The optimizer did not reach it. That gap is reported later, not hidden.", {
    x: 7.72, y: 4.42, w: 4.95, h: 2.05, fontFace: FONT, fontSize: 14, color: C.white, margin: 0,
  });
  footer(s, 15);
}

function s16() {
  const s = slide();
  kicker(s, "CIRCUIT DERIVED FROM THE TRAINED ANGLES");
  title(s, "Layer 1 at w = 0.5, p = 2");
  s.addImage({ path: FIG + "/angles.png", x: 0.4, y: 1.15, w: 8.15, h: 3.97 });
  const stats = [
    ["Qubits", "6"],
    ["Depth p", "2"],
    ["H / RZ / RZZ / RX", "6 / 12 / 30 / 12"],
    ["Logical depth", "15"],
    ["CX if RZZ = 2 CX", "60"],
    ["γ, β, RX = 2β", "0.192, 0.483, 0.967"],
  ];
  stats.forEach((row, i) => {
    const y = 1.2 + i * 0.78;
    s.addText(row[0], { x: 8.75, y, w: 4.1, h: 0.22, fontFace: FONT, fontSize: 12, color: C.cyan, margin: 0 });
    s.addText(row[1], { x: 8.75, y: y + 0.24, w: 4.1, h: 0.32, fontFace: FONT, fontSize: 16, color: C.white, margin: 0, bold: true });
  });
  muted(s, "Logical depth treats K6 as 5 parallel RZZ rounds, plus one RZ round and one RX round per layer, plus the opening Hadamards. Not a transpiled chip depth. Angles are 2*gamma*h and 2*gamma*J from this run.", 0.5, 5.28, 7.9, 1.45, 14);
  footer(s, 16);
}

function s17() {
  const s = slide();
  kicker(s, "GATES AND WHAT A USER WOULD CHANGE");
  title(s, "Each gate has one job in this ansatz");
  const header = ["Gate", "Role in this study", "Angle used"].map((t) => ({
    text: t, options: { fill: { color: C.card2 }, color: C.cyan, bold: true },
  }));
  const data = [
    ["H", "Opens the uniform superposition", "Fixed"],
    ["RZ", "Phase for one asset’s linear coefficient", "2 γ hᵢ"],
    ["RZZ", "Phase for one pair’s interaction", "2 γ Jᵢⱼ"],
    ["RX", "Mixes basis states after the phases", "2 β"],
    ["Measure", "Draws a classical bitstring", "4,096 shots"],
  ];
  const rows = [header, ...data.map((r) => r.map((t, i) => ({
    text: t, options: { fill: { color: C.card }, color: i === 0 ? C.cyan : C.white, bold: i === 0 },
  })))];
  s.addTable(rows, {
    x: 0.5, y: 1.2, w: 12.33, h: 3.55,
    colW: [2.2, 6.5, 3.63],
    border: [{ pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }],
    fontFace: FONT, fontSize: 14, valign: "middle",
  });
  card(s, 0.5, 5.0, 12.33, 1.8);
  s.addText("Changing w rebuilds H, so every RZ and RZZ angle moves. Adding a QAOA layer repeats the cost and mixer block; it does not reuse the same angles. This run did not vary the asset count, so the wire count stayed at six. A diagonal gate does not, by itself, rewrite the measurement probabilities.", {
    x: 0.75, y: 5.22, w: 11.85, h: 1.4, fontFace: FONT, fontSize: 15, color: C.white, margin: 0,
  });
  footer(s, 17);
}

function s18() {
  const s = slide();
  kicker(s, "08   ·   SOURCE CODE");
  title(s, "Three fragments, three jobs");
  const blocks = [
    ["qubo_encoder.py", "Dollar-budget objective in the archive", "E(x) = q x^T Sigma x − mu^T x\n     + lambda (c·x − B)^2\nx_i = (1 − z_i) / 2"],
    ["hybrid_solver.py", "Statevector layer used by the archive", "psi = ones / sqrt(2^n)\npsi *= exp(−i * gamma * cost)\npsi = RX mixer(psi, beta)"],
    ["experiment.py", "Cardinality QUBO diagonal and pair", "Q_ii = wv * Sigma_ii − wr * mu_i\n      + A * (1 − 2B)\nQ_ij = 2 * wv * Sigma_ij + 2A"],
  ];
  blocks.forEach((b, i) => {
    const x = 0.5 + i * 4.2;
    card(s, x, 1.2, 4.02, 4.55);
    s.addText(b[0], { x: x + 0.2, y: 1.4, w: 3.62, h: 0.3, fontFace: MONO, fontSize: 12, color: C.cyan, margin: 0 });
    s.addText(b[1], { x: x + 0.2, y: 1.8, w: 3.62, h: 0.7, fontFace: FONT, fontSize: 15, color: C.white, margin: 0, bold: true });
    s.addText(b[2], { x: x + 0.2, y: 2.65, w: 3.62, h: 2.7, fontFace: MONO, fontSize: 13, color: C.violet, margin: 0 });
  });
  muted(s, "No public repository URL was included with the source archive. The full cardinality script is artifacts/quantumvest/experiment.py. The archive modules are qubo_encoder.py, hybrid_solver.py, benchmarking.py, and main.py.", 0.5, 5.95, 12.3, 0.85, 14);
  footer(s, 18);
}

function s19() {
  const s = slide();
  kicker(s, "09   ·   RESULTS   ·   EXACT VERSUS QAOA");
  title(s, "The best legal sample matched. The state did not peak.");
  const header = ["Case", "Book", "Return", "Vol", "Sharpe", "P(ground)"].map((t) => ({
    text: t, options: { fill: { color: C.card2 }, color: C.cyan, bold: true, align: "center" },
  }));
  const data = [
    ["Exact, min risk  w = 1", "JNJ XOM PG", "3.97%", "12.20%", "0.161", "listed"],
    ["QAOA sample  w = 1", "JNJ XOM PG", "3.97%", "12.20%", "0.161", "3.4%"],
    ["Exact, w = 0 and 0.5", "AAPL JNJ PG", "5.01%", "13.52%", "0.223", "listed"],
    ["QAOA sample  w = 0.5", "AAPL JNJ PG", "5.01%", "13.52%", "0.223", "4.7%"],
    ["Max Sharpe on 20 books", "AAPL JNJ PG", "5.01%", "13.52%", "0.223", "same book"],
  ];
  const rows = [header, ...data.map((r) => r.map((t) => ({
    text: t, options: { fill: { color: C.card }, color: C.white, align: "center" },
  })))];
  s.addTable(rows, {
    x: 0.4, y: 1.2, w: 12.53, h: 3.35,
    colW: [3.15, 2.15, 1.7, 1.7, 1.7, 2.13],
    border: [{ pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }],
    fontFace: FONT, fontSize: 12, valign: "middle",
  });
  card(s, 0.5, 4.75, 12.33, 2.05);
  s.addText("Bit order is AAPL GOOGL JPM JNJ XOM PG, left to right. 100101 is the growth-tilted book. 000111 is the lower-volatility book. At w = 0.5 the expected-energy gap was 0.69: COBYLA did not prepare the ground state. With 4,096 shots the lowest-cost legal sample still was the ground state, because a few percent of a large sample is enough to see it. That is not quantum advantage.", {
    x: 0.75, y: 4.98, w: 11.85, h: 1.65, fontFace: FONT, fontSize: 15, color: C.white, margin: 0,
  });
  footer(s, 19);
}

function s20() {
  const s = slide();
  kicker(s, "PARETO FRONT AND THE WEIGHT SWEEP");
  title(s, "Two legal books dominate this sample");
  s.addImage({ path: FIG + "/pareto.png", x: 0.35, y: 1.15, w: 6.7, h: 4.14 });
  s.addImage({ path: FIG + "/composition.png", x: 7.05, y: 1.2, w: 5.85, h: 2.85 });
  card(s, 7.1, 4.2, 5.75, 2.5);
  s.addText("Exact front: JNJ–XOM–PG and AAPL–JNJ–PG. QAOA’s best-cost legal samples recovered both, so the hypervolume matched: 0.0101. Reference point: volatility 0.233, return −0.042.\n\nThe ground state stays on AAPL–JNJ–PG through w = 0.5 and switches to JNJ–XOM–PG from w = 0.6. A weighted sum can miss a discrete Pareto point. This sample only has two, so that failure did not appear.", {
    x: 7.3, y: 4.38, w: 5.4, h: 2.15, fontFace: FONT, fontSize: 13, color: C.white, margin: 0,
  });
  footer(s, 20);
}

function s21() {
  const s = slide();
  kicker(s, "DEPTH AND SHOTS AT w = 0.5");
  title(s, "Deeper helps the peak. Shots only estimate it.");
  s.addImage({ path: FIG + "/depth.png", x: 0.4, y: 1.2, w: 6.3, h: 3.35 });
  const header = ["p", "Gap", "P(ground)", "Legal mass", "RZZ"].map((t) => ({
    text: t, options: { fill: { color: C.card2 }, color: C.cyan, bold: true, align: "center" },
  }));
  const data = [
    ["1", "1.14", "3.5%", "67%", "15"],
    ["2", "0.64", "4.7%", "94%", "30"],
    ["3", "0.46", "8.1%", "92%", "45"],
  ];
  const rows = [header, ...data.map((r) => r.map((t) => ({
    text: t, options: { fill: { color: C.card }, color: C.white, align: "center" },
  })))];
  s.addTable(rows, {
    x: 6.9, y: 1.25, w: 5.95, h: 2.15,
    colW: [0.9, 1.15, 1.4, 1.4, 1.1],
    border: [{ pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }],
    fontFace: FONT, fontSize: 13, valign: "middle",
  });
  card(s, 6.9, 3.6, 5.95, 1.55);
  s.addText("True P(ground) at the featured p = 2 state is 4.66%. One draw gave 7.4% at 256 shots, 6.3% at 1,024, and 5.3% at 4,096. Legal-shot rates stayed near 88–89%.", {
    x: 7.1, y: 3.78, w: 5.55, h: 1.25, fontFace: FONT, fontSize: 13, color: C.white, margin: 0,
  });
  muted(s, "More layers reduced the energy gap and raised the chance of the ground state. Legal probability was highest at p = 2, not p = 3. Extra shots make the estimate quieter. They do not train a better state.", 0.5, 5.4, 12.3, 1.2, 15);
  footer(s, 21);
}

function s22() {
  const s = slide();
  kicker(s, "NOISE CHECK  ·  NOT A DEVICE SIMULATOR");
  title(s, "Readout flips knock out legal shots");
  s.addImage({ path: FIG + "/noise.png", x: 0.4, y: 1.2, w: 7.2, h: 3.71 });
  const header = ["Model", "Legal mass"].map((t) => ({
    text: t, options: { fill: { color: C.card2 }, color: C.cyan, bold: true },
  }));
  const data = [
    ["Ideal statevector", "87.1%"],
    ["3% bit flips", "74.4%"],
    ["15% uniform + flips", "68.0%"],
  ];
  const rows = [header, ...data.map((r) => r.map((t, i) => ({
    text: t, options: { fill: { color: C.card }, color: i === 1 ? C.green : C.white, align: i === 1 ? "right" : "left" },
  })))];
  s.addTable(rows, {
    x: 7.8, y: 1.25, w: 5.05, h: 2.15,
    colW: [3.15, 1.9],
    border: [{ pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }, { pt: 0.5, color: C.line }],
    fontFace: FONT, fontSize: 13, valign: "middle",
  });
  card(s, 7.8, 3.6, 5.05, 2.55);
  s.addText("Filtering on three 1s removes illegal shots at no extra quantum cost. It cannot repair a legal but suboptimal book. This is not an AerSimulator run and it is not a 1.5% CX depolarizing channel.", {
    x: 8.0, y: 3.82, w: 4.7, h: 2.15, fontFace: FONT, fontSize: 14, color: C.white, margin: 0,
  });
  footer(s, 22);
}

function s23() {
  const s = slide();
  kicker(s, "10   ·   OBSERVATIONS AND LEARNINGS");
  title(s, "What this seed actually taught");
  const notes = [
    ["The sample disagreed with the generator", "GOOGL’s drift was positive. Its 252-day mean was −6.02%. One noisy year is a weak μ."],
    ["The penalty held", "Every exact ground state from w = 0 to w = 1 had exactly three assets."],
    ["Matching is not peaking", "The best legal sample matched the exact book at all 11 weights. Ground-state probability stayed between 2.8% and 5.4%."],
    ["Sharpe was not a third regime", "On these 20 books the maximum Sharpe is the maximum-return book. w = 0.5 did not discover a different one."],
    ["The two encodings agree", "QUBO and Ising energies match to numerical noise. The mapping is not the fragile part."],
    ["A complete graph is already busy", "Fifteen interactions per layer, before any SWAP a real chip would insert."],
  ];
  notes.forEach((n, i) => {
    const x = 0.5 + (i % 3) * 4.2;
    const y = 1.25 + Math.floor(i / 3) * 2.7;
    card(s, x, y, 4.02, 2.5);
    s.addText(n[0], { x: x + 0.2, y: y + 0.2, w: 3.62, h: 0.7, fontFace: FONT, fontSize: 15, color: C.white, margin: 0, bold: true });
    s.addText(n[1], { x: x + 0.2, y: y + 1.0, w: 3.62, h: 1.2, fontFace: FONT, fontSize: 13, color: C.muted, margin: 0 });
  });
  footer(s, 23);
}

function s24() {
  const s = slide();
  kicker(s, "11   ·   CHALLENGES AND LIMITATIONS");
  title(s, "Where the study stops being evidence");
  const items = [
    ["Shallow QAOA", "The expectation gap stayed large. A matched sample after 4,096 shots overstates how sharp the state was."],
    ["No device", "Logical CX counts are a decomposition, not a transpiled circuit. Heavy-hex SWAPs were not counted."],
    ["Thin front", "Two Pareto books cannot show the known weakness of a weighted sum on a non-convex discrete front."],
    ["No live market", "Labels look like equities. The path is simulated. yfinance was not called."],
    ["Two models", "The archive optimizes a dollar budget. These charts optimize a cardinality rule. They answer different questions."],
    ["Local optimizer", "COBYLA plus a handful of starts can still miss a better angle set. The trace is one good start, not a proof of the global QAOA minimum."],
  ];
  items.forEach((item, i) => {
    const y = 1.2 + i * 0.9;
    s.addText(item[0], { x: 0.5, y, w: 2.5, h: 0.7, fontFace: FONT, fontSize: 14, color: C.orange, margin: 0, bold: true });
    s.addText(item[1], { x: 3.15, y, w: 9.6, h: 0.75, fontFace: FONT, fontSize: 15, color: C.white, margin: 0 });
  });
  footer(s, 24);
}

function s25() {
  const s = slide();
  kicker(s, "12   ·   CONCLUSION AND FUTURE SCOPE");
  title(s, "A checked mapping, not a trading result");
  card(s, 0.5, 1.25, 6.15, 4.0);
  s.addText("SHOWN", { x: 0.75, y: 1.48, w: 5.6, h: 0.28, fontFace: FONT, fontSize: 12, color: C.green, margin: 0 });
  s.addText("Synthetic prices became μ and Σ. A cardinality QUBO became an Ising model whose energies match. A p = 2 QAOA state, trained with COBYLA, produced a best legal sample equal to the exact ground state at every weight in this seed. Depth, shots, and readout noise moved the distribution in the directions the circuit story predicts.", {
    x: 0.75, y: 1.95, w: 5.65, h: 2.9, fontFace: FONT, fontSize: 15, color: C.white, margin: 0,
  });
  card(s, 6.85, 1.25, 6.0, 4.0);
  s.addText("NEXT, IF THE WORK CONTINUES", { x: 7.1, y: 1.48, w: 5.5, h: 0.28, fontFace: FONT, fontSize: 12, color: C.cyan, margin: 0 });
  s.addText("Shrink sample means toward a prior before they enter the Hamiltonian. Run the same ansatz in Qiskit Aer when that stack is available. Transpile the complete graph and count SWAPs. Move to a universe too large to enumerate, and only then ask whether the quantum sample is useful.", {
    x: 7.1, y: 1.95, w: 5.5, h: 2.9, fontFace: FONT, fontSize: 15, color: C.white, margin: 0,
  });
  muted(s, "Prajwal  ·  Amity University Bengaluru  ·  B.Tech CSE  ·  2023–2027  ·  December 2026. The Ising map and RX mixer follow the submitted archive. The cardinality sweep was executed for this submission. Disclose tool assistance on the internship form.", 0.5, 5.5, 12.3, 1.2, 14);
  footer(s, 25);
}

s01(); s02(); s03(); s04(); s05(); s06(); s07(); s08(); s09(); s10();
s11(); s12(); s13(); s14(); s15(); s16(); s17(); s18(); s19(); s20();
s21(); s22(); s23(); s24(); s25();

pres.writeFile({ fileName: "/workspace/artifacts/quantumvest/QuantumVest_Project22.pptx" })
  .then(() => console.log("wrote pptx"))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
