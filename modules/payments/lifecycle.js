import { randomUUID } from "node:crypto";
import { requireValid } from "../shared/validation.js";
import { record } from "../shared/history.js";
import { simulate } from "../simulation/index.js";
import { refund } from "../refunds/index.js";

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
  const outcome = simulate(amount, scenario);
  const p = {
    id: "pay_" + randomUUID(),
    reference,
    amount,
    currency,
    method,
    scenario: outcome.scenario,
    refunded: 0,
    events: [],
  };
  record(p, "created");
  record(p, "pending");
  record(p, outcome.status);
  if (p.status !== "authorized" || b.manual) return p;
  return record(p, "captured");
}

export function update(p, { action, amount }) {
  if (action === "refund") return refund(p, amount);
  requireValid(
    p.status === "authorized" && ["capture", "cancel"].includes(action),
    409,
    "Invalid transition",
  );
  return record(p, action === "capture" ? "captured" : "cancelled");
}
