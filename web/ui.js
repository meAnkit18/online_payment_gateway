export const $ = (id) => document.getElementById(id);
export const money = (p, n = p.amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: p.currency,
  }).format(n / 100);
export function task(fn) {
  return async (e) => {
    e?.preventDefault();
    $("warning").textContent = $("error").textContent = "";
    try {
      await fn();
    } catch (err) {
      $($("detail").open ? "warning" : "error").textContent = err.message;
    }
  };
}
export function modal(name, content) {
  $("title").textContent = name;
  $("body").innerHTML = content;
  $("warning").textContent = "";
  $("detail").showModal();
}
