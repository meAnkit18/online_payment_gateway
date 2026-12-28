export function requireValid(ok, status = 422, message = "Invalid input") {
  if (!ok) throw Object.assign(new Error(message), { status });
}
