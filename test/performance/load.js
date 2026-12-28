import { setup, order } from "../helpers/client.js";
const { call, merchant, server } = await setup();
console.log("Node", process.version, new Date().toISOString());
for (const [workers, n] of [
  [10, 100],
  [100, 200],
  [150, 300],
  [1, 10],
]) {
  const token = await merchant(),
    ms = [],
    codes = {};
  let i = 0;
  const start = performance.now();
  await Promise.all(
    Array.from({ length: workers }, async () => {
      while (i++ < n) {
        const t = performance.now();
        const [code] = await call("payments", order, token);
        ms.push(performance.now() - t);
        codes[code] = (codes[code] || 0) + 1;
      }
    }),
  );
  ms.sort((a, b) => a - b);
  console.log(
    workers,
    n,
    codes,
    "p95 ms",
    ms[Math.ceil(n * 0.95) - 1].toFixed(1),
    "requests/s",
    ((n * 1000) / (performance.now() - start)).toFixed(1),
  );
}
server.close();
