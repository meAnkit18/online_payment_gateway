import test from "node:test";
import assert from "node:assert/strict";
import { simulate } from "./index.js";

test("fraud threshold excludes the exact limit", () => {
  assert.equal(simulate(5000000, "Success").status, "authorized");
  assert.deepEqual(simulate(5000001, "Success"), {
    status: "failed",
    scenario: "Fraud block",
  });
});
test("unknown scenarios are rejected", () => {
  assert.throws(() => simulate(100, "Unknown"), { status: 422 });
});
