import { randomUUID } from "node:crypto";
export function requireValid(ok, status = 422, message = "Invalid input") {
  if (!ok) throw Object.assign(new Error(message), { status });
}
export function refundable(state, left, value) {
  return (
    state === "captured" &&
    Number.isSafeInteger(value) &&
    value > 0 &&
    value <= left
  );
}
export function record(p, status, amount = 0) {
  p.status = status;
  p.events.push({
    id: randomUUID(),
    status,
    amount,
    time: new Date().toISOString(),
  });
  return p;
}
export function create(b) {
  const { amount, currency, method, reference, scenario } = b;
  requireValid(
    Number.isSafeInteger(amount) && amount > 0 && amount <= 100000000,
  );
  requireValid(
    ["INR", "USD"].includes(currency) &&
      ["Card", "UPI", "Net banking"].includes(method),
  );
  requireValid(
    typeof reference === "string" && /^[a-zA-Z0-9_-]{1,32}$/.test(reference),
  );
  requireValid(
    [
      "Success",
      "Decline",
      "Insufficient funds",
      "Expired card",
      "Timeout",
      "Fraud block",
      "Invalid credentials",
    ].includes(scenario),
  );
  const p = {
    id: "pay_" + randomUUID(),
    reference,
    amount,
    currency,
    method,
    scenario,
    refunded: 0,
    events: [],
  };
  record(p, "created");
  record(p, "pending");
  if (amount > 5000000) p.scenario = "Fraud block";
  if (p.scenario !== "Success")
    return record(p, p.scenario === "Timeout" ? "expired" : "failed");
  record(p, "authorized");
  return b.manual ? p : record(p, "captured");
}
export function update(p, { action, amount }) {
  if (action === "refund") {
    requireValid(
      refundable(p.status, p.amount - p.refunded, amount),
      409,
      "Check refundable balance",
    );
    p.refunded += amount;
    return record(p, p.amount === p.refunded ? "refunded" : "captured", amount);
  }
  requireValid(
    p.status === "authorized" && ["capture", "cancel"].includes(action),
    409,
    "Invalid transition",
  );
  return record(p, action === "capture" ? "captured" : "cancelled");
}
