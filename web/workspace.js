import { api, setToken, getToken } from "./api.js";
import { $, task, modal } from "./ui.js";
import { draw, reload } from "./transactions.js";
async function openKey(key) {
  const old = getToken();
  setToken(key);
  try {
    await reload();
    localStorage.labKey = key;
    for (const id of ["state", "channel", "search"]) $(id).value = "";
    draw();
    document.querySelector("h1").textContent =
      key === localStorage.demoKey ? "Payment lab · Demo" : "Payment lab";
    $("demo").textContent =
      key === localStorage.demoKey ? "Back to my workspace" : "Open demo";
    $("detail").close();
  } catch (e) {
    setToken(old);
    throw e;
  }
}
$("account").onclick = () => {
  modal(
    "Test workspace",
    "<p>Save your test key before switching. Rotation invalidates the previous key.</p><label>Workspace key<input type=password id=secret></label><button id=reveal>Show key</button> <button id=switcher>Open</button> <button id=rotate>Rotate</button> <button id=fresh>New workspace</button>",
  );
  $("secret").value = getToken() || "";
  $("reveal").onclick = () =>
    ($("secret").type = $("secret").type === "password" ? "text" : "password");
  $("switcher").onclick = task(() => openKey($("secret").value.trim()));
  $("rotate").onclick = task(async () => {
    const key = (await api("rotate", {})).key;
    if (getToken() === localStorage.demoKey) localStorage.demoKey = key;
    if (getToken() === localStorage.personalKey) localStorage.personalKey = key;
    await openKey(key);
  });
  $("fresh").onclick = task(async () =>
    openKey((await api("merchants", {})).key),
  );
};
async function switchDemo() {
  $("demo").disabled = true;
  try {
    if (getToken() && getToken() === localStorage.demoKey) {
      localStorage.personalKey ||= (await api("merchants", {})).key;
      await openKey(localStorage.personalKey);
    } else {
      if (getToken()) localStorage.personalKey = getToken();
      localStorage.demoKey ||= (await api("demo", {})).key;
      await openKey(localStorage.demoKey);
    }
  } finally {
    $("demo").disabled = false;
  }
}
$("demo").onclick = task(switchDemo);
task(async () => (getToken() ? openKey(getToken()) : switchDemo()))();
