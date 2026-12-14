import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Package,
  Search,
  Truck,
} from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { useStore } from "../context/StoreContext";

const formatNaira = (amount = 0) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(amount);

/* Cart theme tokens: page #202020, card #292929, accent #E0B790. */
const cardClass = "rounded-3xl border border-white/10 bg-[#292929] p-5 sm:p-6";

function IconBadge({ icon: Icon }) {
  return (
    <span className="grid size-9 place-items-center rounded-full bg-[#E0B790]/10 text-[#E0B790]">
      <Icon aria-hidden="true" className="size-4" />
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

export default function TrackOrder({ order, title = "Billing Orders" }) {
  const { orders, loading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("id") || "";
  const [query, setQuery] = useState(initialQuery);

  const normalizedQuery = query.trim().toLowerCase();
  const matchedOrder = normalizedQuery
    ? orders.find(
        (o) =>
          o.id?.toLowerCase() === normalizedQuery ||
          o.shipment?.trackingNumber?.toLowerCase() === normalizedQuery,
      )
    : orders[0];

  const orderToShow =
    order && Object.keys(order).length > 0 ? order : matchedOrder;

  const handleSearch = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      setSearchParams({ id: trimmed });
    } else {
      setSearchParams({});
    }
  };

  return (
    <main className="min-h-screen bg-[#202020] pb-16 pt-28 text-[#f3f0e9] md:pt-36">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <form
          onSubmit={handleSearch}
          className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-[#292929] p-3"
        >
          <Search aria-hidden="true" className="ml-2 size-4 text-white/45" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter Order ID (e.g. ORD-123456) or Tracking No"
            className="min-w-[200px] flex-1 bg-transparent px-2 py-1.5 font-sans text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-[#06503A] px-5 py-2 font-sans text-xs font-semibold text-white transition hover:opacity-90"
          >
            Track order
          </button>
        </form>

        {orderToShow ? (
          <TrackContent order={orderToShow} title={title} />
        ) : (
          <section className="rounded-3xl border border-white/10 bg-[#292929] px-6 py-16 text-center">
            <Package className="mx-auto size-10 text-white/25" />
            <h1 className="mt-4 font-serif text-2xl font-normal text-white">
              {loading
                ? "Loading orders..."
                : normalizedQuery
                  ? "No matching order found"
                  : "No orders placed yet"}
            </h1>
            <p className="mt-2 font-sans text-xs text-white/55">
              {loading
                ? "Syncing live order data from Firebase."
                : normalizedQuery
                  ? "Double-check your Order ID or tracking number and try again."
                  : "Once an order is placed at checkout, its live status will appear here."}
            </p>
            {!loading && (
              <Link
                to="/shop"
                className="mt-6 inline-flex rounded-full bg-[#06503A] px-6 py-2.5 font-sans text-xs font-semibold text-white transition hover:opacity-90"
              >
                Explore fragrances
              </Link>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
