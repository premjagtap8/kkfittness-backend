export const PAYMENT_MODES = ["cash", "upi", "card", "bank_transfer", "cheque"];

// "Cash" / "UPI" / "Bank Transfer" / "bank-transfer"  ->  "cash" / "upi" / "bank_transfer"
// Empty values become undefined so the field counts as "not provided".
export const normalizePaymentMode = (value) =>
  typeof value === "string" && value.trim() !== ""
    ? value.trim().toLowerCase().replace(/[\s-]+/g, "_")
    : undefined;