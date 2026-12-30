import { create, update } from "../payments/lifecycle.js";

// Amounts and refunds are in paise or cents. Oldest orders come first.
const orders = [
  ["BOOKS-2401", "UPI", 64900],
  ["STUDIO-2402", "Card", 4900, "Success", [], "USD"],
  ["TRAVEL-2403", "Net banking", 865000, "Insufficient funds"],
  ["GADGET-2404", "Card", 6250000],
  ["CAFE-2405", "UPI", 28550],
  ["COURSE-2406", "Net banking", 349900, "Success", ["cancel"]],
  ["MUSIC-2407", "Card", 1299, "Expired card", [], "USD"],
  ["BOOKS-2408", "UPI", 159900, "Success", [39900]],
  ["TRAVEL-2409", "Net banking", 789000],
  ["CAFE-2410", "UPI", 49500, "Timeout"],
  ["STUDIO-2411", "Card", 8900, "Decline", [], "USD"],
  ["SHOES-2412", "Card", 249900, "Success", [49900, 200000]],
  ["COURSE-2413", "Net banking", 450000, "Success", ["hold"]],
  ["LAB-2414", "Card", 125000, "Success", [25000]],
  ["CAFE-2415", "UPI", 37500],
];

export function demoPayments(now = Date.now()) {
  return orders.map(
    (
      [
        reference,
        method,
        amount,
        scenario = "Success",
        actions = [],
        currency = "INR",
      ],
      i,
    ) => {
      const manual = actions.includes("hold") || actions.includes("cancel");
      const payment = create({
        reference,
        method,
        amount,
        currency,
        scenario,
        manual,
      });
      for (const action of actions) {
        if (action === "cancel") update(payment, { action });
        else if (typeof action === "number")
          update(payment, { action: "refund", amount: action });
      }
      const start = now - (orders.length - 1 - i) * 11 * 3600000 - 300000;
      payment.events.forEach((event, index) => {
        const delay = index < 4 ? index * 1000 : (index - 3) * 60000;
        event.time = new Date(start + delay).toISOString();
      });
      return payment;
    },
  );
}
