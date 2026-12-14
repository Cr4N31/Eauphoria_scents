import { useState } from "react";
import { ArrowLeft, Banknote, CheckCircle2, CreditCard, Wallet } from "lucide-react";
import { Link } from "react-router";
import { siGooglepay, siPaypal } from "simple-icons";
import { useCart } from "../context/CartContext";
import { useStore } from "../context/StoreContext";
import CustomSelect from "../shared/CustomSelect";
import FlowSection from "../shared/FlowSection";

const paymentMethods = [
  { id: "paypal", label: "PayPal" },
  { id: "mastercard", label: "Mastercard" },
  { id: "google-pay", label: "Google Pay" },
  { id: "cash", label: "Cash on delivery" },
];

const formatPrice = (price) =>
  `₦${price.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function PaymentMark({ method }) {
  if (method === "mastercard") {
    return (
      <span aria-hidden="true" className="flex items-center">
        <span className="size-3 rounded-full bg-[#eb001b]" />
        <span className="-ml-1.5 size-3 rounded-full bg-[#f79e1b]/90" />
      </span>
    );
  }
  if (method === "google-pay") {
    return (
      <svg
        aria-hidden="true"
        className="size-4"
        viewBox="0 0 24 24"
        fill={`#${siGooglepay.hex}`}
      >
        <path d={siGooglepay.path} />
      </svg>
    );
  }
  if (method === "paypal") {
    return (
      <svg
        aria-hidden="true"
        className="size-4"
        viewBox="0 0 24 24"
        fill={`#${siPaypal.hex}`}
      >
        <path d={siPaypal.path} />
      </svg>
    );
  }
  return <Banknote aria-hidden="true" className="size-4 text-[#06503A]" />;
}

function Checkout() {
  const { items, count, clearCart } = useCart();
  const { shippingDestinations: destinations, createOrder } = useStore();
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [destinationName, setDestinationName] = useState(
    () => destinations[0]?.name ?? "Lagos State",
  );
  const [recipient, setRecipient] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [cardAdded, setCardAdded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [notice, setNotice] = useState("");

  const destination =
    destinations.find((item) => item.name === destinationName) ??
    destinations[0] ?? { name: "Lagos State", fee: 0 };
  const total = subtotal + destination.fee;

  const handleAddCard = (event) => {
    event.preventDefault();
    setCardAdded(true);
    setPaymentMethod("card");
    setNotice("");
  };

  const handleConfirm = async () => {
    if (!recipient.trim()) {
      setNotice("Please enter your full name for delivery.");
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setNotice("Please enter a valid email address so you can track your order.");
      return;
    }
    if (!deliveryAddress.trim()) {
      setNotice("Please enter your delivery address.");
      return;
    }

    const paymentLabel =
      paymentMethod === "card"
        ? "Card"
        : (paymentMethods.find((m) => m.id === paymentMethod)?.label ??
          "Cash on delivery");

    setSubmitting(true);
    setNotice("");
    try {
      const order = await createOrder({
        recipient,
        phone,
        email: normalizedEmail,
        deliveryAddress,
        destinationName: destination.name,
        shippingFee: destination.fee,
        paymentMethod: paymentLabel,
        items,
        discount: 0,
      });
      try {
        sessionStorage.setItem("eauphoria-track-email", normalizedEmail);
      } catch {
        // Ignore sessionStorage errors
      }
      clearCart();
      setPlacedOrder(order);
    } catch (err) {
      setNotice(
        err?.message || "Could not place your order. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <main className="min-h-screen bg-[#202020] px-4 pb-16 pt-10 text-[#f3f0e9] sm:px-8 sm:pt-14">
        <div className="mx-auto max-w-2xl rounded-2xl border border-white/10 bg-[#292929] p-7 text-center sm:p-10">
          <CheckCircle2 className="mx-auto size-12 text-[#E0B790]" />
          <p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-[#E0B790]">
            Order confirmed
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal sm:text-4xl">
            Thank you, {placedOrder.shipment?.recipient}
          </h1>
          <p className="mt-3 text-sm text-white/65">
            Your order has been saved and is now being prepared for dispatch.
          </p>
          <dl className="mx-auto mt-6 max-w-md space-y-2.5 rounded-xl border border-white/10 bg-[#202020] p-4 text-left text-xs">
            <div className="flex justify-between">
              <dt className="text-white/50">Order ID</dt>
              <dd className="font-semibold text-white">{placedOrder.id}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-white/50">Tracking Number</dt>
              <dd className="font-semibold text-[#E0B790]">
                {placedOrder.shipment?.trackingNumber}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-white/50">Order Email</dt>
              <dd className="text-white">{placedOrder.email}</dd>
            </div>
            <div className="flex justify-between">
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

  if (items.length === 0) {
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

            <fieldset className="mt-6">
              <legend className="font-serif text-2xl font-normal">
                Select payment method
              </legend>
              <div className="mt-5 space-y-2.5">
                {paymentMethods.map((method) => (
                  <label
                    key={method.id}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3.5 transition ${
                      paymentMethod === method.id
                        ? "border-[#06503A]/70 bg-[#202020]"
                        : "border-white/5 bg-[#202020]/70 hover:border-white/15"
                    }`}
                  >
                    <span className="flex items-center gap-3 text-sm">
                      <PaymentMark method={method.id} />
                      {method.label}
                    </span>
                    <input
                      type="radio"
                      name="payment-method"
                      value={method.id}
                      checked={paymentMethod === method.id}
                      onChange={() => {
                        setPaymentMethod(method.id);
                        setNotice("");
                      }}
                      className="size-4 accent-[#06503A]"
                    />
                  </label>
                ))}
                {cardAdded && (
                  <div className="flex items-center justify-between rounded-xl border border-[#06503A]/70 bg-[#202020] px-4 py-3.5 text-sm">
                    <span className="flex items-center gap-3">
                      <CreditCard className="size-4 text-[#E0B790]" />
                      New card for this checkout
                    </span>
                    <span className="text-xs text-[#E0B790]">Selected</span>
                  </div>
                )}
              </div>
            </fieldset>

            <form
              onSubmit={handleAddCard}
              className="mt-7 border-t border-white/10 pt-6"
            >
              <h2 className="flex items-center gap-2 font-serif text-xl font-normal">
                <CreditCard className="size-4 text-[#E0B790]" />
                Add new card
              </h2>
              <p className="mt-1 text-[11px] leading-relaxed text-white/45">
                Card numbers are never stored in the database.
              </p>
              <div className="mt-5 space-y-4">
                <label className="block text-xs text-white/75">
                  Card holder name <span className="text-[#E0B790]">*</span>
                  <input
                    type="text"
                    name="cardholder"
                    autoComplete="cc-name"
                    required
                    placeholder="Enter name"
                    className="mt-2 w-full rounded-xl border border-white/5 bg-[#202020] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#E0B790]/60 focus:outline-none"
                  />
                </label>
                <label className="block text-xs text-white/75">
                  Card number <span className="text-[#E0B790]">*</span>
                  <input
                    type="text"
                    name="card-number"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    maxLength={23}
                    pattern="[0-9 ]{12,23}"
                    required
                    placeholder="Card number"
                    className="mt-2 w-full rounded-xl border border-white/5 bg-[#202020] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#E0B790]/60 focus:outline-none"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-xs text-white/75">
                    Expiry date <span className="text-[#E0B790]">*</span>
                    <input
                      type="text"
                      name="expiry"
                      autoComplete="cc-exp"
                      inputMode="numeric"
                      maxLength={5}
                      pattern="(0[1-9]|1[0-2])\/[0-9]{2}"
                      required
                      placeholder="MM/YY"
                      className="mt-2 w-full rounded-xl border border-white/5 bg-[#202020] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#E0B790]/60 focus:outline-none"
                    />
                  </label>
                  <label className="block text-xs text-white/75">
                    CVV <span className="text-[#E0B790]">*</span>
                    <input
                      type="password"
                      name="cvv"
                      autoComplete="cc-csc"
                      inputMode="numeric"
                      maxLength={4}
                      pattern="[0-9]{3,4}"
                      required
                      placeholder="Code"
                      className="mt-2 w-full rounded-xl border border-white/5 bg-[#202020] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#E0B790]/60 focus:outline-none"
                    />
                  </label>
                </div>
              </div>
              <button
                type="submit"
                className="mt-5 rounded-full bg-[#06503A] px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
              >
                {cardAdded ? "Update card selection" : "Use this card"}
              </button>
            </form>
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
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirm}
              className="mt-6 w-full rounded-full bg-[#06503A] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? "Placing order..." : "Place order"}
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
