import { requireValid } from "../shared/validation.js";
import { record } from "../shared/history.js";
export function refundable(state, left, value) {
  return (
    state === "captured" &&
    Number.isSafeInteger(value) &&
    value > 0 &&
    value <= left
  );
}

export function refund(p, amount) {
  requireValid(
    refundable(p.status, p.amount - p.refunded, amount),
    409,
    "Check refundable balance",
  );
  p.refunded += amount;
  return record(p, p.amount === p.refunded ? "refunded" : "captured", amount);
}
