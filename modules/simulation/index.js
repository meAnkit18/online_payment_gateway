import { requireValid } from "../shared/validation.js";

export function simulate(amount, scenario) {
  requireValid(
    [
      "Success",
      "Decline",
      "Insufficient funds",
      "Expired card",
      "Timeout",
      "Fraud block",
      "Invalid credentials",
    ].includes(scenario),
  );
  if (amount > 5000000) scenario = "Fraud block";
  if (scenario === "Success") return { scenario, status: "authorized" };
  return { scenario, status: scenario === "Timeout" ? "expired" : "failed" };
}
