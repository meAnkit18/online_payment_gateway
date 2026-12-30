import { api } from "./api.js";
import { $, money, task, modal } from "./ui.js";
let rows = [];
export function draw() {
  $("stats").innerHTML = [
    ["Payments", rows.length],
    ["Captured", rows.filter((p) => p.status === "captured").length],
    ["Refunds", rows.flatMap((p) => p.events).filter((e) => e.amount).length],
  ]
    .map(
      ([label, n]) =>
        "<div><small>" + label + "</small><strong>" + n + "</strong></div>",
    )
    .join("");
  const items = rows.filter(
    (p) =>
      (!$("state").value || $("state").value === p.status) &&
      (!$("channel").value || $("channel").value === p.method) &&
      (p.reference + " " + p.id)
        .toLowerCase()
        .includes($("search").value.toLowerCase()),
  );
  $("empty").hidden = items.length > 0;
  $("empty").textContent = rows.length
    ? "No matching transactions."
    : "Simulate your first payment to see its history here.";
  $("list").replaceChildren();
  for (const p of items) {
    const a = document.createElement("article");
    a.innerHTML =
      "<button>" +
      p.reference +
      "<small>" +
      p.method +
      " · " +
      new Date(p.events[0].time).toLocaleString() +
      '</small></button><b class="' +
      p.status +
      '">' +
      p.status +
      "</b><span>" +
      money(p) +
      "</span>";
    a.firstChild.onclick = () => show(p);
    $("list").append(a);
  }
}
export async function reload() {
  rows = await api();
  draw();
}
export function show(p) {
  modal(
    p.reference,
    "<p>" +
      p.id +
      "</p><strong>" +
      money(p) +
      "</strong><p>" +
      p.method +
      " · " +
      p.scenario +
      "</p>" +
      p.events
        .map(
          (e) =>
            "<article>" +
            (e.amount ? "Refund " + money(p, e.amount) : e.status) +
            "<small>" +
            new Date(e.time).toLocaleString() +
            "</small></article>",
        )
        .join(""),
  );
  function action(name) {
    const btn = document.createElement("button"),
      key = crypto.randomUUID();
    btn.textContent = name;
    btn.onclick = task(async () => {
      if (name === "Refund" && !$("refund").reportValidity()) return;
      btn.disabled = true;
      try {
        const result = await api(
          "payments/" + p.id,
          {
            action: name.toLowerCase(),
            amount: name === "Refund" ? Math.round($("refund").value * 100) : 0,
          },
          key,
        );
        show(result);
        await reload();
      } finally {
        btn.disabled = false;
      }
    });
    $("body").append(btn);
  }
  if (p.status === "authorized") {
    action("Capture");
    action("Cancel");
  }
  if (p.status === "captured") {
    const left = p.amount - p.refunded;
    $("body").innerHTML +=
      "<label>Refund amount · available " +
      money(p, left) +
      "<input id=refund type=number required min=.01 step=.01 max=" +
      left / 100 +
      " value=" +
      left / 100 +
      "></label>";
    action("Refund");
  }
}
