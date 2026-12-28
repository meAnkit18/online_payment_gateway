let token = localStorage.labKey;
export function setToken(value) {
  token = value;
}
export function getToken() {
  return token;
}
export async function api(path = "payments", data, key = crypto.randomUUID()) {
  const r = await fetch("/v1/" + path, {
    method: data ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      "Idempotency-Key": key,
    },
    body: JSON.stringify(data),
  });
  const item = await r.json();
  if (!r.ok) throw Error(item.error);
  return item;
}
