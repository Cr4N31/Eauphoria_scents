import PaystackPop from "@paystack/inline-js";

export const PAYSTACK_PUBLIC_KEY = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || "";

export function assertPaystackConfigured() {
  if (!PAYSTACK_PUBLIC_KEY || !String(PAYSTACK_PUBLIC_KEY).startsWith("pk_")) {
    throw new Error(
      "Paystack is not configured. Add VITE_PAYSTACK_PUBLIC_KEY to .env.local",
    );
  }
}

/** Convert Naira amount to kobo (Paystack's lowest unit). */
export function toKobo(nairaAmount) {
  return Math.round(Number(nairaAmount || 0) * 100);
}

/**
 * Opens the Paystack checkout popup.
 * Resolves with the transaction object on success.
 * Rejects if the customer cancels or Paystack errors.
 */
export function startPaystackPayment({
  email,
  amountNaira,
  reference,
  metadata = {},
  firstName = "",
  phone = "",
}) {
  assertPaystackConfigured();

  return new Promise((resolve, reject) => {
    const popup = new PaystackPop();
    popup.newTransaction({
      key: PAYSTACK_PUBLIC_KEY,
      email,
      amount: toKobo(amountNaira),
      currency: "NGN",
      reference,
      firstName: firstName || undefined,
      phone: phone || undefined,
      metadata,
      onSuccess: (transaction) => resolve(transaction),
      onCancel: () => reject(new Error("Payment cancelled")),
      onError: (error) =>
        reject(new Error(error?.message || "Payment failed. Please try again.")),
    });
  });
}
