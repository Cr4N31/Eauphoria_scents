import { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  ImagePlus,
  Upload,
  Wallet,
} from "lucide-react";
import { Link } from "react-router";
import { useCart } from "../context/CartContext";
import { useStore } from "../context/StoreContext";
import CustomSelect from "../shared/CustomSelect";
import FlowSection from "../shared/FlowSection";

const formatPrice = (price) =>
  `₦${Number(price || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const BANK_TRANSFER = {
  accountName: "Eauphoria Ventures By Christopher Richard",
  accountNumber: "6113457828",
  bank: "Moniepoint MFB",
};

const MAX_PROOF_BYTES = 8 * 1024 * 1024;

function Checkout() {
  const { items, count, clearCart } = useCart();
  const { shippingDestinations: destinations, createOrder } = useStore();
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const [destinationName, setDestinationName] = useState(
    () => destinations[0]?.name ?? "Lagos State",
  );
  const [recipient, setRecipient] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [step, setStep] = useState("details"); // details | payment | done
  const [draft, setDraft] = useState(null);
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [notice, setNotice] = useState("");
  const [copiedField, setCopiedField] = useState("");
  const fileInputRef = useRef(null);

  const destination =
    destinations.find((item) => item.name === destinationName) ??
    destinations[0] ?? { name: "Lagos State", fee: 0 };
  const total = subtotal + destination.fee;

  const payableTotal = draft?.total ?? total;

  const bankRows = useMemo(
    () => [
      { label: "Account name", value: BANK_TRANSFER.accountName, copy: true },
      {
        label: "Account number",
        value: BANK_TRANSFER.accountNumber,
        copy: true,
      },
      { label: "Bank", value: BANK_TRANSFER.bank, copy: false },
      { label: "Amount", value: formatPrice(payableTotal), copy: false },
    ],
    [payableTotal],
  );

  const handleCopy = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(""), 1800);
    } catch {
      setNotice("Could not copy. Please copy the details manually.");
    }
  };

  const handlePlaceOrder = () => {
    if (!recipient.trim()) {
      setNotice("Please enter your full name for delivery.");
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (
      !normalizedEmail ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      setNotice(
        "Please enter a valid email address so you can track your order.",
      );
      return;
    }
    if (!deliveryAddress.trim()) {
      setNotice("Please enter your delivery address.");
      return;
    }
    if (total <= 0) {
      setNotice("Order total must be greater than zero.");
      return;
    }

    setNotice("");
    setDraft({
      recipient: recipient.trim(),
      phone: phone.trim(),
      email: normalizedEmail,
      deliveryAddress: deliveryAddress.trim(),
      destinationName: destination.name,
      shippingFee: destination.fee,
      items: items.map((item) => ({ ...item })),
      total,
    });
    setStep("payment");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleProofChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice("Please upload an image of your transfer screenshot.");
      return;
    }
    if (file.size > MAX_PROOF_BYTES) {
      setNotice("Screenshot must be 8MB or smaller.");
      return;
    }
    setNotice("");
    setProofFile(file);
    const reader = new FileReader();
    reader.onload = () => setProofPreview(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const handlePaid = async () => {
    if (!draft) {
      setNotice("Please complete delivery details first.");
      setStep("details");
      return;
    }
    if (!proofFile) {
      setNotice("Upload your payment screenshot before confirming.");
      return;
    }

    setSubmitting(true);
    setNotice("");
    try {
      const order = await createOrder({
        recipient: draft.recipient,
        phone: draft.phone,
        email: draft.email,
        deliveryAddress: draft.deliveryAddress,
        destinationName: draft.destinationName,
        shippingFee: draft.shippingFee,
        paymentMethod: "Bank transfer · Moniepoint MFB",
        paymentStatus: "proof_submitted",
        paymentProofFile: proofFile,
        bankAccountName: BANK_TRANSFER.accountName,
        bankAccountNumber: BANK_TRANSFER.accountNumber,
        bankName: BANK_TRANSFER.bank,
        items: draft.items,
        discount: 0,
      });

      try {
        sessionStorage.setItem("eauphoria-track-email", draft.email);
      } catch {
        // Ignore sessionStorage errors
      }

      clearCart();
      setPlacedOrder(order);
      setStep("done");
      setProofFile(null);
      setProofPreview("");
      setDraft(null);
    } catch (err) {
      setNotice(
        err?.message || "Could not confirm payment. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (step === "done" && placedOrder) {
    return (
      <main className="min-h-screen bg-[#202020] px-4 pb-16 pt-10 text-[#f3f0e9] sm:px-8 sm:pt-14">
        <div className="mx-auto max-w-2xl rounded-2xl border border-white/10 bg-[#292929] p-7 text-center sm:p-10">
          <CheckCircle2 className="mx-auto size-12 text-[#E0B790]" />
          <p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-[#E0B790]">
            Payment submitted
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal sm:text-4xl">
            Thank you, {placedOrder.shipment?.recipient}
          </h1>
          <p className="mt-3 text-sm text-white/65">
            We received your transfer screenshot. Your order is saved and will
            be prepared once payment is confirmed.
          </p>
          <dl className="mx-auto mt-6 max-w-md space-y-2.5 rounded-xl border border-white/10 bg-[#202020] p-4 text-left text-xs">
            <div className="flex justify-between gap-3">
              <dt className="text-white/50">Order ID</dt>
              <dd className="font-semibold text-white">{placedOrder.id}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/50">Tracking Number</dt>
              <dd className="font-semibold text-[#E0B790]">
                {placedOrder.shipment?.trackingNumber}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/50">Order Email</dt>
              <dd className="text-white">{placedOrder.email}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/50">Estimated Arrival</dt>
              <dd className="text-white">{placedOrder.estimatedArrival}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-white/50">
            Use <span className="text-[#E0B790]">{placedOrder.email}</span> to
            log in and track your order anytime.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={`/track-order?id=${encodeURIComponent(placedOrder.id)}`}
              className="inline-flex rounded-full bg-[#06503A] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Track your order
            </Link>
            <Link
              to="/shop"
              className="inline-flex rounded-full border border-white/15 px-6 py-3 text-sm text-white/80 transition hover:border-[#E0B790] hover:text-[#E0B790]"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0 && step !== "payment") {
    return (
      <main className="min-h-screen bg-[#202020] px-4 pb-16 pt-10 text-[#f3f0e9] sm:px-8 sm:pt-14">
        <div className="mx-auto max-w-6xl">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 text-xs text-white/60 transition hover:text-[#E0B790]"
          >
            <ArrowLeft className="size-4" />
            Back to shopping bag
          </Link>
          <section className="py-20 text-center">
            <Wallet className="mx-auto size-10 text-white/25" />
            <h1 className="mt-5 font-serif text-3xl font-normal">
              Your bag is empty
            </h1>
            <p className="mt-2 text-sm text-white/50">
              Add a fragrance before continuing to checkout.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex rounded-full bg-[#06503A] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Explore fragrances
            </Link>
          </section>
        </div>
      </main>
    );
  }

  if (step === "payment" && draft) {
    return (
      <main className="min-h-screen bg-[#202020] px-4 pb-16 pt-10 text-[#f3f0e9] sm:px-8 sm:pt-14">
        <div className="mx-auto max-w-2xl">
          <button
            type="button"
            onClick={() => {
              setStep("details");
              setNotice("");
            }}
            className="inline-flex items-center gap-2 text-xs text-white/60 transition hover:text-[#E0B790]"
          >
            <ArrowLeft className="size-4" />
            Back to delivery details
          </button>

          <header className="mt-6 border-b border-white/10 pb-5">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#E0B790]">
              Step 2 · bank transfer
            </p>
            <h1 className="mt-1 font-serif text-4xl font-normal sm:text-5xl">
              Make payment
            </h1>
            <p className="mt-3 text-sm text-white/60">
              Transfer the exact amount below, then upload your payment
              screenshot and tap Paid.
            </p>
          </header>

          <section className="mt-6 rounded-2xl border border-white/10 bg-[#292929] p-5 sm:p-7">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#E0B790]">
              Transfer to
            </p>
            <dl className="mt-4 space-y-3">
              {bankRows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-start justify-between gap-3 border-b border-white/5 pb-3 last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <dt className="text-[11px] text-white/45">{row.label}</dt>
                    <dd className="mt-0.5 break-words text-sm font-medium text-white">
                      {row.value}
                    </dd>
                  </div>
                  {row.copy ? (
                    <button
                      type="button"
                      onClick={() => handleCopy(row.label, row.value)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-[#E0B790] transition hover:border-[#E0B790]/50 hover:bg-[#E0B790]/10"
                    >
                      <Copy className="size-3" />
                      {copiedField === row.label ? "Copied" : "Copy"}
                    </button>
                  ) : null}
                </div>
              ))}
            </dl>
          </section>

          <section className="mt-5 rounded-2xl border border-white/10 bg-[#292929] p-5 sm:p-7">
            <h2 className="font-serif text-2xl font-normal">
              Upload payment screenshot
            </h2>
            <p className="mt-2 text-xs text-white/50">
              JPG, PNG, or similar · max 8MB
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleProofChange}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#E0B790]/40 bg-[#202020] px-4 py-8 text-center transition hover:border-[#E0B790] hover:bg-[#E0B790]/5"
            >
              {proofPreview ? (
                <img
                  src={proofPreview}
                  alt="Payment screenshot preview"
                  className="max-h-56 w-auto rounded-lg object-contain"
                />
              ) : (
                <>
                  <ImagePlus className="size-8 text-[#E0B790]" />
                  <span className="text-sm text-white/80">
                    Tap to choose screenshot
                  </span>
                </>
              )}
            </button>

            {proofFile ? (
              <p className="mt-3 flex items-center gap-2 text-xs text-white/55">
                <Upload className="size-3.5 text-[#E0B790]" />
                {proofFile.name}
              </p>
            ) : null}
          </section>

          <button
            type="button"
            disabled={submitting}
            onClick={handlePaid}
            className="mt-6 w-full rounded-full bg-[#06503A] px-5 py-3.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Confirming…" : "Paid"}
          </button>
          <p
            role="status"
            aria-live="polite"
            className="mt-3 min-h-5 text-center text-xs text-[#E0B790]"
          >
            {notice}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#202020] px-4 pb-16 pt-10 text-[#f3f0e9] sm:px-8 sm:pt-14">
      <div className="mx-auto max-w-6xl">
        <FlowSection delay={0.04}>
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 text-xs text-white/60 transition hover:text-[#E0B790]"
          >
            <ArrowLeft className="size-4" />
            Back to shopping bag
          </Link>
        </FlowSection>

        <FlowSection
          as="header"
          delay={0.08}
          className="mt-6 border-b border-white/10 pb-5"
        >
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#E0B790]">
            Eauphoria · almost yours
          </p>
          <h1 className="mt-1 font-serif text-4xl font-normal sm:text-5xl">
            Checkout
          </h1>
        </FlowSection>

        <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8">
          <FlowSection
            as="section"
            delay={0.12}
            className="rounded-2xl border border-white/10 bg-[#292929] p-5 sm:p-7"
          >
            <div className="border-b border-white/10 pb-6">
              <h2 className="font-serif text-2xl font-normal">
                Delivery details
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block text-xs text-white/75">
                  Full name <span className="text-[#E0B790]">*</span>
                  <input
                    type="text"
                    required
                    value={recipient}
                    onChange={(e) => {
                      setRecipient(e.target.value);
                      setNotice("");
                    }}
                    placeholder="Recipient full name"
                    className="mt-2 w-full rounded-xl border border-white/5 bg-[#202020] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#E0B790]/60 focus:outline-none"
                  />
                </label>
                <label className="block text-xs text-white/75">
                  Phone number
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="080..."
                    className="mt-2 w-full rounded-xl border border-white/5 bg-[#202020] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#E0B790]/60 focus:outline-none"
                  />
                </label>
                <label className="block text-xs text-white/75 sm:col-span-2">
                  Email address <span className="text-[#E0B790]">*</span>
                  <span className="ml-1.5 text-[11px] text-white/45">
                    (used to log in and track your order)
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setNotice("");
                    }}
                    placeholder="you@example.com"
                    className="mt-2 w-full rounded-xl border border-white/5 bg-[#202020] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#E0B790]/60 focus:outline-none"
                  />
                </label>
                <label className="block text-xs text-white/75 sm:col-span-2">
                  Delivery address <span className="text-[#E0B790]">*</span>
                  <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => {
                      setDeliveryAddress(e.target.value);
                      setNotice("");
                    }}
                    placeholder="Street address, area, city"
                    className="mt-2 w-full rounded-xl border border-white/5 bg-[#202020] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#E0B790]/60 focus:outline-none"
                  />
                </label>
              </div>
              <div className="mt-4 block text-xs text-white/70">
                <span className="block">Shipping destination</span>
                <CustomSelect
                  ariaLabel="Shipping destination"
                  variant="dark"
                  value={destinationName}
                  options={destinations.map((item) => item.name)}
                  onChange={setDestinationName}
                  className="mt-2"
                />
              </div>
            </div>
          </FlowSection>

          <FlowSection
            as="aside"
            delay={0.18}
            className="h-fit rounded-2xl border border-white/10 bg-[#292929] p-5 sm:p-6 lg:sticky lg:top-8"
          >
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#E0B790]">
              Eauphoria
            </p>
            <h2 className="mt-1 font-serif text-2xl font-normal">
              Order summary
            </h2>
            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between text-white/55">
                <dt>Items</dt>
                <dd className="text-white">{count}</dd>
              </div>
              <div className="flex justify-between text-white/55">
                <dt>Subtotal</dt>
                <dd className="text-white">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-white/55">
                <dt>Shipping fee</dt>
                <dd className="text-white">{formatPrice(destination.fee)}</dd>
              </div>
              <div className="flex justify-between text-white/55">
                <dt>Discount</dt>
                <dd className="text-white">{formatPrice(0)}</dd>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-3 font-medium text-white">
                <dt>Total</dt>
                <dd className="text-[#E0B790]">{formatPrice(total)}</dd>
              </div>
            </dl>
            <p className="mt-4 text-center text-[11px] text-white/45">
              Next: transfer to Moniepoint and upload proof
            </p>
            <button
              type="button"
              onClick={handlePlaceOrder}
              className="mt-3 w-full rounded-full bg-[#06503A] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Place order
            </button>
            <p
              role="status"
              aria-live="polite"
              className="mt-3 min-h-5 text-center text-xs text-[#E0B790]"
            >
              {notice}
            </p>
          </FlowSection>
        </div>
      </div>
    </main>
  );
}

export default Checkout;
