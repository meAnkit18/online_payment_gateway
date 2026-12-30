import { demoPayments } from "../../modules/demo/index.js";
import http from "node:http";
import { readFileSync } from "node:fs";
import { requireValid } from "../../modules/shared/validation.js";
const files = new Map();
for (const name of [
  "index.html",
  "styles.css",
  "app.js",
  "api.js",
  "transactions.js",
  "ui.js",
  "workspace.js",
]) {
  const type = name.endsWith(".js")
    ? "text/javascript"
    : name.endsWith(".css")
      ? "text/css"
      : "text/html";
  files.set(name === "index.html" ? "/" : "/" + name, {
    type,
    data: readFileSync(new URL("../../web/" + name, import.meta.url)),
  });
}
export function routes(accounts, service) {
  const server = http.createServer(async (req, res) => {
    const send = (code, obj) => {
      res.writeHead(code, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(obj));
    };
    try {
      requireValid(
        /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host),
        403,
      );
      const file = files.get(req.url);
      if (file && req.method === "GET") {
        res.writeHead(200, {
          "Content-Type": file.type + ";charset=utf-8",
          "Cache-Control": "no-cache",
        });
        return res.end(file.data);
      }
      const post = req.method === "POST";
      requireValid(post || req.method === "GET", 405);
      let body = "";
      if (post) {
        requireValid(req.headers["content-type"] === "application/json", 415);
        for await (const chunk of req) {
          body += chunk;
          requireValid(body.length <= 4096, 413);
        }
      }

      if (post && req.url === "/v1/demo")
        return send(201, accounts.issue(undefined, demoPayments()));
      if (post && req.url === "/v1/merchants")
        return send(201, accounts.issue());
      const owner = accounts.authenticate(req.headers.authorization);
      const delay = accounts.retryAfter(owner);
      if (delay) {
        res.setHeader("Retry-After", delay);
        return send(429, { error: "Try again later" });
      }
      if (post && req.url === "/v1/rotate")
        return send(200, accounts.issue(owner));
      const match = req.url.match(/^\/v1\/payments(?:\/(pay_[a-f0-9-]+))?$/);
      requireValid(match, 404);
      const id = match[1];

      if (!post) return send(200, service.read(owner, id));
      const { created, result } = service.submit(
        owner,
        id,
        req.headers["idempotency-key"],
        req.url,
        body,
      );
      send(created ? 201 : 200, result);
    } catch (e) {
      send(e.status || (e instanceof SyntaxError ? 400 : 500), {
        error: e.status ? e.message : "Request failed",
      });
    }
  });
  return server;
}
