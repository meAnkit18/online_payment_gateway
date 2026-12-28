import test from "node:test";
import assert from "node:assert/strict";
import { order } from "../fixtures/order.js";
import { create, update, refundable } from "../../src/domain/payment.js";
for (const amount of [0, -1, "abc", 0.5, 100000001])
  test("reject " + amount, () =>
    assert.throws(() => create({ ...order, amount })),
  );
for (const scenario of [
  "Decline",
  "Expired card",
  "Insufficient funds",
  "Invalid credentials",
  "Timeout",
  "Fraud block",
]) {
  test(scenario, () => {
    const p = create({ ...order, scenario });
    assert.equal(p.status, scenario === "Timeout" ? "expired" : "failed");
    assert.throws(() => update(p, { action: "capture" }));
  });
}
test("refund predicates", () => {
  for (const value of [0, 1, 100, 101, 0.5])
    assert.equal(refundable("captured", 100, value), [1, 100].includes(value));
  assert.equal(refundable("failed", 100, 1), false);
});
test("manual cancel is final", () => {
  const p = create({ ...order, manual: true });
  assert.equal(update(p, { action: "cancel" }).status, "cancelled");
  assert.throws(() => update(p, { action: "capture" }));
});
test("amount rule", () =>
  assert.equal(create({ ...order, amount: 5000001 }).status, "failed"));
