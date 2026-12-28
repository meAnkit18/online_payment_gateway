import test from "node:test";
import assert from "node:assert/strict";
import { workspaces } from "./index.js";

test("each merchant has an independent request quota", (t) => {
  t.mock.method(Date, "now", () => 1000);
  const service = workspaces({});
  for (let i = 0; i < 200; i++) assert.equal(service.retryAfter(1), 0);
  assert.equal(service.retryAfter(1), 60);
  assert.equal(service.retryAfter(2), 0);
  Date.now.mock.mockImplementation(() => 61000);
  assert.equal(service.retryAfter(1), 0);
});
