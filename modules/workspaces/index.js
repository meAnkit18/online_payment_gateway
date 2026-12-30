import { randomBytes, createHash } from "node:crypto";
import { requireValid } from "../shared/validation.js";
const hash = (s) => createHash("sha256").update(s).digest("hex");
export function workspaces(repo) {
  const limits = new Map();
  return {
    issue(owner, initialPayments = []) {
      const key = "test_sk_" + randomBytes(24).toString("hex");
      if (owner) repo.rotate(owner, hash(key));
      else repo.createMerchant(hash(key), initialPayments);
      return { key };
    },
    authenticate(header = "") {
      const user = repo.findMerchant(hash(header.replace(/^Bearer /, "")));
      requireValid(user, 401, "Open a valid workspace");
      return user.id;
    },
    retryAfter(owner) {
      const now = Date.now();
      let window = limits.get(owner);
      if (!window || now >= window.end) {
        window = { end: now + 60000, n: 0 };
        limits.set(owner, window);
      }
      return ++window.n > 200 ? Math.ceil((window.end - now) / 1000) : 0;
    },
  };
}
