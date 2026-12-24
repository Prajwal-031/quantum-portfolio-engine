export function usd(value: number, digits = 0): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function px(value: number): string {
  return usd(value, 2);
}

export function pct(value: number, digits = 0): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function signedPctPoints(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

export function vetoText(code: string): string {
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
    if (Number.isFinite(gotN) && Number.isFinite(capN)) {
      return `Volatility ${(gotN * 100).toFixed(1)}% is above the ${(capN * 100).toFixed(0)}% cap.`;
    }
    return "Volatility is above the cap.";
  }
  return code;
}
