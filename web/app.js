import { api } from "./api.js";
import { $, task } from "./ui.js";
import { draw, show, reload } from "./transactions.js";
import "./workspace.js";
const next = () =>
  ($("ref").value = "ORD-" + crypto.randomUUID().slice(0, 6).toUpperCase());
$("filters").oninput = draw;
$("refresh").onclick = task(reload);
let last, key;
$("checkout").onsubmit = task(async () => {
  const data = {
    reference: $("ref").value,
    amount: Math.round($("amt").value * 100),
    currency: $("currency").value,
    method: $("method").value,
    scenario: $("scenario").value,
    manual: $("manual").checked,
  };
  if (last !== JSON.stringify(data)) {
    key = crypto.randomUUID();
    last = JSON.stringify(data);
  }
  const btn = $("checkout").querySelector("button");
  btn.disabled = true;
  try {
    const result = await api("payments", data, key);
    next();
    last = null;
    show(result);
    await reload();
  } finally {
    btn.disabled = false;
  }
});
next();
