import { api, setToken, getToken } from "./api.js";
import { $, task, modal } from "./ui.js";
import { reload } from "./transactions.js";
async function openKey(key) {
  const old = getToken();
  setToken(key);
  try {
    await reload();
    localStorage.labKey = key;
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
  $("rotate").onclick = task(async () =>
    openKey((await api("rotate", {})).key),
  );
  $("fresh").onclick = task(async () =>
    openKey((await api("merchants", {})).key),
  );
};
task(async () => openKey(getToken() || (await api("merchants", {})).key))();
