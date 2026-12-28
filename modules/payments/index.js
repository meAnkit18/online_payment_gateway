import { createHash } from "node:crypto";
import { requireValid } from "../shared/validation.js";
import { create, update } from "./lifecycle.js";
export function payments(repo) {
  function find(owner, id) {
    const payment = repo.find(owner, id);
    requireValid(payment, 404, "Payment unavailable");
    return payment;
  }
  return {
    read: (owner, id) => (id ? find(owner, id) : repo.list(owner)),
    submit(owner, id, key, path, body) {
      const payment = id && find(owner, id);
      requireValid(key && key.length <= 100, 400, "Provide Idempotency-Key");
      const prior = repo.replay(owner, key);
      const fingerprint = createHash("sha256")
        .update(path + body)
        .digest("hex");
      if (prior) {
        requireValid(prior.body === fingerprint, 409, "Key conflict");
        return { created: false, result: JSON.parse(prior.result) };
      }
      const input = JSON.parse(body);
      requireValid(input && typeof input === "object");
      const result = payment ? update(payment, input) : create(input);
      repo.save(owner, result, key, fingerprint);
      return { created: !id, result };
    },
  };
}
