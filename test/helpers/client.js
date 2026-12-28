import { gateway } from "../../src/server.js";
import { once } from "node:events";
export { order } from "../fixtures/order.js";
export async function setup() {
  const server = gateway().listen(0, "127.0.0.1");
  await once(server, "listening");
  async function call(
    path = "payments",
    body,
    token = "",
    key = crypto.randomUUID(),
  ) {
    const r = await fetch(
      "http://127.0.0.1:" + server.address().port + "/v1/" + path,
      {
        method: body ? "POST" : "GET",
        headers: {
          authorization: "Bearer " + token,
          "content-type": "application/json",
          "idempotency-key": key,
        },
        body: JSON.stringify(body),
      },
    );
    return [r.status, await r.json()];
  }
  const merchant = async () => (await call("merchants", {}))[1].key;
  return { call, merchant, server };
}
