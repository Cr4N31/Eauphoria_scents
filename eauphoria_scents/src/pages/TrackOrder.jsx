import { createElement, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  LogOut,
  Mail,
  Package,
  Truck,
} from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { useStore } from "../context/StoreContext";

const TRACK_EMAIL_KEY = "eauphoria-track-email";

const formatNaira = (amount = 0) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(amount);

/* Cart theme tokens: page #202020, card #292929, accent #E0B790. */
const cardClass = "rounded-3xl border border-white/10 bg-[#292929] p-5 sm:p-6";

function IconBadge({ icon }) {
  return (
    <span className="grid size-9 place-items-center rounded-full bg-[#E0B790]/10 text-[#E0B790]">
      {createElement(icon, { "aria-hidden": "true", className: "size-4" })}
    </span>
  );
}

function Label({ children }) {
  return (
    <p className="font-sans text-xs font-medium text-white/55">{children}</p>
  );
}

function CopyButton({ value }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable, ignore
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "Tracking number copied" : "Copy tracking number"}
      className="grid size-6 shrink-0 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
    >
      {copied ? (
        <Check aria-hidden="true" className="size-3.5 text-[#E0B790]" />
      ) : (
        <Copy aria-hidden="true" className="size-3.5" />
      )}
    </button>
  );
}

function TrackContent({ order, title }) {
  const {
    statusMessage,
    origin,
    destination,
    progress = 0,
    estimatedArrival,
    deliveryDays,
    timeline = [],
    shipment = {},
    items = [],
    shippingFee = 0,
    discount = 0,
  } = order;

  const percent = Math.min(Math.max(progress, 0), 100);
  const itemCount = items.reduce((sum, item) => sum + (item.quantity ?? 1), 0);
  const subTotal = items.reduce(
    (sum, item) => sum + item.price * (item.quantity ?? 1),
    0,
  );
  const total = subTotal + shippingFee - discount;

  return (
    <section
      aria-label="Order tracking"
      className="w-full space-y-4 rounded-3xl bg-[#202020] p-4 font-sans text-[#f3f0e9] md:p-6"
    >
      {title && (
        <h1 className="px-1 pb-1 font-sans text-sm font-medium text-white">
          {title}
        </h1>
      )}

      {/* Row 1: status, arrival, delivery time */}
      <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
        <div className={cardClass}>
          <IconBadge icon={Truck} />
          <h2 className="mt-4 font-sans text-base font-semibold text-white">
            {statusMessage}
          </h2>

          <div className="mt-5 flex items-center gap-2 text-xs">
            <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-white/90">
              <Package aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="truncate">{origin}</span>
            </span>
            <span
              aria-hidden="true"
              className="flex min-w-6 flex-1 items-center"
            >
              <span className="size-1.5 rounded-full bg-white" />
              <span className="h-px flex-1 border-t border-dotted border-white/60" />
              <span className="size-1.5 rounded-full bg-white" />
            </span>
            <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-white/90">
              <Package aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="truncate">{destination}</span>
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Delivery progress"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-5 h-2 w-full overflow-hidden rounded-full bg-white/10"
          >
            <div
              className="h-full rounded-full bg-[#E0B790] transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <div className={`${cardClass} flex flex-col justify-between gap-6`}>
          <IconBadge icon={Truck} />
          <div>
            <Label>Estimated Arrival</Label>
            <p className="mt-1 font-sans text-xl font-bold text-white sm:text-2xl">
              {estimatedArrival}
            </p>
          </div>
        </div>

        <div className={`${cardClass} flex flex-col justify-between gap-6`}>
          <IconBadge icon={Clock} />
          <div>
            <Label>Delivery in</Label>
            <p className="mt-1 font-sans text-xl font-bold text-white sm:text-2xl">
              {deliveryDays} {deliveryDays === 1 ? "Day" : "Days"}
            </p>
          </div>
        </div>
      </div>

      {/* Row 2: timeline and shipment */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className={cardClass}>
          <Label>Timeline</Label>
          <ol className="mt-4 space-y-4">
            {timeline.map((event, index) => (
              <li
                key={`${event.date}-${event.time}-${event.title}-${index}`}
                className="grid grid-cols-[5.5rem_1fr] gap-3"
              >
                <div className="text-xs text-white/55">
                  <p className={index === 0 ? "font-medium text-white" : ""}>
                    {event.date}
                    {index === 0 ? " (Now)" : ""}
                  </p>
                  <p className="text-white/35">{event.time}</p>
                </div>
                <div className="relative border-l border-white/15 pl-4">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[5px] top-1 size-2 rounded-full ${
                      index === 0 ? "bg-[#E0B790]" : "bg-white/30"
                    }`}
                  />
                  <p className="font-heading text-sm font-medium text-white">
                    {event.title}
                  </p>
                  <p className="text-xs text-white/55">{event.location}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className={cardClass}>
          <Label>Shipment</Label>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <IconBadge icon={Package} />
              <div className="min-w-0">
                <p className="font-heading text-base font-medium text-white">
                  {shipment.carrier}
                </p>
                <p className="text-xs text-white/55">
                  {shipment.carrierAddress}
                </p>
              </div>
            </div>

            <div className="sm:border-l sm:border-white/20 sm:pl-6">
              <p className="font-heading text-base font-medium text-white">
                Recipient
              </p>
              <p className="text-xs text-white/55">{shipment.recipient}</p>
            </div>

            <div>
              <p className="font-heading text-base font-medium text-white">
                Tracking No
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-white/55">
                <span className="break-all">{shipment.trackingNumber}</span>
                {shipment.trackingNumber && (
                  <CopyButton value={shipment.trackingNumber} />
                )}
              </p>
            </div>

            <div className="sm:border-l sm:border-white/20 sm:pl-6">
              <p className="font-heading text-base font-medium text-white">
                Delivery Address
              </p>
              <p className="text-xs text-white/55">
                {shipment.deliveryAddress}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: items and summary */}
      <div className="grid gap-4 lg:grid-cols-[1fr_20rem] lg:items-start">
        <ul className="grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-4 rounded-3xl border border-white/10 bg-[#292929] p-3"
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="size-20 shrink-0 rounded-2xl object-cover"
                />
              ) : (
                <span className="grid size-20 shrink-0 place-items-center rounded-2xl bg-white/10 text-white/60">
                  <Package aria-hidden="true" className="size-6" />
                </span>
              )}
              <div className="min-w-0">
                <p className="font-heading text-base font-medium leading-tight text-white">
                  {item.name}
                  {item.quantity > 1 && (
                    <span className="ml-1 text-xs font-normal text-white/55">
                      x{item.quantity}
                    </span>
                  )}
                </p>
                <p className="mt-1 truncate text-xs text-white/55">
                  {item.notes}
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#E0B790]">
                  {formatNaira(item.price)}
                  {item.href ? (
                    <Link
                      to={item.href}
                      aria-label={`View ${item.name}`}
                      className="grid size-5 place-items-center rounded-full bg-[#E0B790] text-[#202020]"
                    >
                      <ArrowUpRight aria-hidden="true" className="size-3" />
                    </Link>
                  ) : null}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <aside className={cardClass}>
          <h2 className="font-heading text-lg font-medium text-white">
            Order summary
          </h2>
          <dl className="mt-5 space-y-3 text-sm text-white/55">
            <div className="flex justify-between">
              <dt>Items</dt>
              <dd className="text-white">{itemCount}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Sub total</dt>
              <dd className="text-white">{formatNaira(subTotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Shipping fee</dt>
              <dd className="text-white">{formatNaira(shippingFee)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Discount</dt>
              <dd className="text-white">-{formatNaira(discount)}</dd>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-3 font-semibold text-white">
              <dt>Total</dt>
              <dd>{formatNaira(total)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}

function readSavedEmail() {
  try {
    return sessionStorage.getItem(TRACK_EMAIL_KEY) || "";
  } catch {
    return "";
  }
}

export default function TrackOrder({ order, title = "Billing Orders" }) {
  const { orders, loading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [loggedInEmail, setLoggedInEmail] = useState(readSavedEmail);
  const [emailInput, setEmailInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const requestedId = searchParams.get("id") || "";

  const normalizedEmail = loggedInEmail.trim().toLowerCase();
  const userOrders = normalizedEmail
    ? orders.filter((o) => {
        const orderEmail = (o.email || o.shipment?.email || "")
          .trim()
          .toLowerCase();
        return orderEmail === normalizedEmail;
      })
    : [];

  const selectedOrder =
    (requestedId
      ? userOrders.find(
          (o) =>
            o.id?.toLowerCase() === requestedId.toLowerCase() ||
            o.shipment?.trackingNumber?.toLowerCase() ===
              requestedId.toLowerCase(),
        )
      : null) || userOrders[0];

  const orderToShow =
    order && Object.keys(order).length > 0 ? order : selectedOrder;

  const handleLogin = (event) => {
    event.preventDefault();
    const cleaned = emailInput.trim().toLowerCase();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setLoginError("Please enter a valid email address.");
      return;
    }
    setLoginError("");
    setLoggedInEmail(cleaned);
    try {
      sessionStorage.setItem(TRACK_EMAIL_KEY, cleaned);
    } catch {
      // Ignore sessionStorage errors
    }
  };

  const handleSignOut = () => {
    setLoggedInEmail("");
    setEmailInput("");
    setLoginError("");
    setSearchParams({});
    try {
      sessionStorage.removeItem(TRACK_EMAIL_KEY);
    } catch {
      // Ignore sessionStorage errors
    }
  };

  if (order && Object.keys(order).length > 0) {
    return (
      <main className="min-h-screen bg-[#202020] pb-16 pt-28 text-[#f3f0e9] md:pt-36">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <TrackContent order={order} title={title} />
        </div>
      </main>
    );
  }

  if (!normalizedEmail) {
    return (
      <main className="min-h-screen bg-[#202020] px-4 pb-16 pt-32 text-[#f3f0e9] sm:px-6 md:pt-40">
        <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-[#292929] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <IconBadge icon={Mail} />
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#E0B790]">
                Order Tracking
              </p>
              <h1 className="font-serif text-2xl font-normal text-white">
                Track your order
              </h1>
            </div>
          </div>

          <p className="mt-4 font-sans text-xs leading-relaxed text-white/60">
            Log in with the email address you used when placing your order to
            view live delivery status and updates.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <label className="block font-sans text-xs text-white/75">
              Order email address
              <input
                type="email"
                required
                autoComplete="email"
                value={emailInput}
                onChange={(e) => {
                  setEmailInput(e.target.value);
                  setLoginError("");
                }}
                placeholder="you@example.com"
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#202020] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#E0B790]/60 focus:outline-none"
              />
            </label>

            {loginError && (
              <p role="alert" className="font-sans text-xs text-red-400">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#06503A] px-6 py-3 font-sans text-sm font-semibold text-white transition hover:opacity-90"
            >
              View my orders
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#202020] pb-16 pt-28 text-[#f3f0e9] md:pt-36">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#292929] px-4 py-3">
          <div className="flex items-center gap-2.5 text-xs text-white/75">
            <Mail aria-hidden="true" className="size-4 text-[#E0B790]" />
            <span>
              Signed in as{" "}
              <strong className="font-medium text-white">
                {normalizedEmail}
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 font-sans text-xs text-white/80 transition hover:border-[#E0B790] hover:text-[#E0B790]"
          >
            <LogOut aria-hidden="true" className="size-3.5" />
            Switch email
          </button>
        </div>

        {userOrders.length > 1 && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {userOrders.map((item) => {
              const active = orderToShow?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSearchParams({ id: item.id })}
                  className={`rounded-full border px-4 py-1.5 font-sans text-xs transition ${
                    active
                      ? "border-[#E0B790] bg-[#E0B790] font-semibold text-[#202020]"
                      : "border-white/15 bg-[#292929] text-white/75 hover:border-white/30"
                  }`}
                >
                  {item.id} · {item.status}
                </button>
              );
            })}
          </div>
        )}

        {orderToShow ? (
          <TrackContent
            order={orderToShow}
            title={`${title} · ${orderToShow.id}`}
          />
        ) : (
          <section className="rounded-3xl border border-white/10 bg-[#292929] px-6 py-16 text-center">
            <Package className="mx-auto size-10 text-white/25" />
            <h1 className="mt-4 font-serif text-2xl font-normal text-white">
              {loading
                ? "Loading your orders..."
                : "No orders found for this email"}
            </h1>
            <p className="mt-2 font-sans text-xs text-white/55">
              {loading
                ? "Syncing live order data from Firebase."
                : `We couldn't find any orders placed with ${normalizedEmail}.`}
            </p>
            {!loading && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex rounded-full border border-white/15 px-5 py-2.5 font-sans text-xs text-white/85 transition hover:border-[#E0B790] hover:text-[#E0B790]"
                >
                  Try another email
                </button>
                <Link
                  to="/shop"
                  className="inline-flex rounded-full bg-[#06503A] px-6 py-2.5 font-sans text-xs font-semibold text-white transition hover:opacity-90"
                >
                  Explore fragrances
                </Link>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
