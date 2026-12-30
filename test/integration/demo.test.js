import test from "node:test";
import assert from "node:assert/strict";
import { setup } from "../helpers/client.js";

test("demo orders are isolated, persistent across reads and editable", async (t) => {
  const { server, call, merchant } = await setup();
  t.after(() => server.close());
  const original = await merchant();
  const [status, { key }] = await call("demo", {});
  assert.equal(status, 201);
  const list = async (token) => (await call("payments", undefined, token))[1];
  const orders = await list(key);
  assert.equal(orders.length, 15);
  assert.deepEqual(await list(key), orders);
  assert.deepEqual(await list(original), []);
  assert.equal(new Set(orders.map((p) => p.status)).size, 6);
  const partial = orders.find((p) => p.reference === "LAB-2414");
  assert.equal(partial.amount - partial.refunded, 100000);
  const [, result] = await call(
    "payments/" + partial.id,
    { action: "refund", amount: 100000 },
    key,
  );
  assert.equal(result.status, "refunded");
  assert.equal((await list(key)).length, 15);
});
