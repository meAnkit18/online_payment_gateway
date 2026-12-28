import test from "node:test";
import assert from "node:assert/strict";
import { refundable, refund } from "./index.js";

test("refund predicates", () => {
  for (const value of [0, 1, 100, 101, 0.5])
    assert.equal(refundable("captured", 100, value), [1, 100].includes(value));
  assert.equal(refundable("failed", 100, 1), false);
});

test("an excessive refund leaves the balance and history unchanged", () => {
  const payment = { status: "captured", amount: 100, refunded: 0, events: [] };
  refund(payment, 30);
  assert.throws(() => refund(payment, 71), { status: 409 });
  assert.equal(payment.refunded, 30);
  assert.equal(payment.events.length, 1);
  assert.equal(refund(payment, 70).status, "refunded");
});
