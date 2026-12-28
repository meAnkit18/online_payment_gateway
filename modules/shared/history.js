import { randomUUID } from "node:crypto";
export function record(p, status, amount = 0) {
  p.status = status;
  p.events.push({
    id: randomUUID(),
    status,
    amount,
    time: new Date().toISOString(),
  });
  return p;
}
