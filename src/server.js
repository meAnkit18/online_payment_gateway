import { openRepository } from "./infrastructure/sqlite.js";
import { payments } from "../modules/payments/index.js";
import { workspaces } from "../modules/workspaces/index.js";
import { routes } from "./http/routes.js";
export function gateway(file = ":memory:") {
  const repo = openRepository(file);
  return routes(workspaces(repo), payments(repo)).on("close", repo.close);
}
if (import.meta.main)
  gateway("lab.sqlite").listen(4173, "127.0.0.1", () =>
    console.log("http://127.0.0.1:4173"),
  );
