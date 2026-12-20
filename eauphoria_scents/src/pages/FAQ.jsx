import { useEffect, useState } from "react";
import { Link } from "react-router";
import { SITE } from "../data/siteInfo";

const heading = "font-['Cormorant_Garamond',serif]";
const { delivery, exchange, routes } = SITE;

const FAQS = [
  // Orders
  {
    cat: "Orders",
    q: "How do I place an order?",
    a: "Browse the shop, add your fragrances to the bag, then check out and pay through Paystack. You will get an email confirmation once payment goes through.",
  },
  {
    cat: "Orders",
    q: "I paid but did not get a confirmation. What now?",
    a: "Wait a few minutes and check your spam folder. If nothing arrives, email or call us with your Paystack reference and we will confirm your order.",
  },
  {
    cat: "Orders",
    q: "Can I cancel my order?",
    a: "Orders cannot be cancelled once they are placed, because we process them the same day. You can exchange your goods for items of the same value, so please check your order carefully before paying.",
    link: { to: routes.customerService, label: "Read about exchanges" },
  },
  {
    cat: "Orders",
    q: "How do I track my order?",
    a: "Use the Track Your Order page with your order details. If the status does not move for a day or two, contact us and we will check with the courier.",
    link: { to: routes.trackOrder, label: "Go to Track Your Order" },
  },
  // Shipping
  {
    cat: "Shipping",
    q: "Where do you deliver?",
    a: `We deliver ${delivery.coverage}. We do not ship internationally at the moment.`,
  },
  {
    cat: "Shipping",
    q: "How long does delivery take?",
    a: `Orders are processed ${delivery.processingTime}, and delivery takes ${delivery.deliveryTime}, whether you are in Lagos, Abuja or any other state.`,
  },
  {
    cat: "Shipping",
    q: "How much is delivery?",
    a: `The fee depends on your location and is shown at checkout before you pay.${
      delivery.freeShippingThreshold
        ? ` Delivery is free on orders above ${delivery.freeShippingThreshold}.`
        : ""
    }`,
  },
  {
    cat: "Shipping",
    q: "What if I miss my delivery?",
    a: "The courier will call you first, so keep your phone on. If delivery fails because of a wrong address or no answer, contact us to rearrange. A re-delivery fee may apply.",
  },
  // Exchanges and refunds
  {
    cat: "Exchanges",
    q: "Do you offer refunds?",
    a: "No. Every order is carefully checked and processed before it is sent out, so we do not offer refunds. You can exchange goods for items of the same value instead.",
    link: { to: routes.customerService, label: "Read the full policy" },
  },
  {
    cat: "Exchanges",
    q: "Can I exchange a fragrance?",
    a: `Yes, you can exchange it for goods of the same value if it is unopened, unused and in its original packaging, and you contact us within ${exchange.windowDays} days of delivery.`,
  },
  {
    cat: "Exchanges",
    q: "My item arrived damaged or wrong. What should I do?",
    a: `Contact us within ${exchange.reportDamageHours} hours of delivery with photos of the product and packaging, and we will arrange a replacement or exchange.`,
  },
  // Payments
  {
    cat: "Payments",
    q: "How can I pay?",
    a: "We use Paystack, so you can pay with the options Paystack offers at checkout, such as card or bank transfer.",
  },
  {
    cat: "Payments",
    q: "Is it safe to pay on your site?",
    a: "Yes. Payment happens on Paystack's secure page. We never see or store your full card details.",
  },
  // Fragrances
  {
    cat: "Fragrances",
    q: "Are your fragrances authentic?",
    a: "Yes, we sell genuine fragrances. If you ever doubt a product you bought from us, contact us right away.",
  },
  {
    cat: "Fragrances",
    q: "How do I choose a scent?",
    a: "Our Guide page explains fragrance notes and families. You can also message us on WhatsApp and we will help you pick.",
    link: { to: "/guide", label: "Open the Guide" },
  },
  {
    cat: "Fragrances",
    q: "How should I store my perfume?",
    a: "Keep it in a cool, dry place away from direct sunlight and heat. A drawer or wardrobe is better than a bathroom shelf.",
  },
  // Privacy
  {
    cat: "Your data",
    q: "What do you do with my personal information?",
    a: "We use it to process and deliver your orders and to support you. We do not sell it. See the Privacy Policy for the details and your rights.",
    link: { to: routes.privacy, label: "Read the Privacy Policy" },
  },
  {
    cat: "Your data",
    q: "How do I change my consent choices?",
    a: "Open the consent settings from the footer or the Consent Policy page and update your choices at any time.",
    link: { to: routes.consent, label: "Read the Consent Policy" },
  },
];

const CATEGORIES = ["All", ...Array.from(new Set(FAQS.map((f) => f.cat)))];

function Item({ item, open, onToggle, id }) {
  return (
    <div className="border-b border-[#06503A]/15">
      <h3>
        <button
          type="button"
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-6 py-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B790]"
        >
          <span
            className={`${heading} text-xl font-semibold text-[#06503A] md:text-2xl`}
          >
            {item.q}
          </span>
          <span
            aria-hidden="true"
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#06503A]/30 text-[#06503A] transition-transform duration-300 ${
              open ? "rotate-45 bg-[#E0B790] border-[#E0B790]" : ""
            }`}
          >
            +
          </span>
        </button>
      </h3>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-btn`}
        className={`grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <p className="max-w-2xl pb-3 text-[15px] leading-7 text-[#202020]/80">
            {item.a}
          </p>
          {item.link && (
            <Link
              to={item.link.to}
              className="mb-5 inline-block text-sm text-[#06503A] underline decoration-[#E0B790] decoration-2 underline-offset-4"
            >
              {item.link.label}
            </Link>
          )}
          {!item.link && <div className="pb-2" />}
        </div>
      </div>
    </div>
  );
}

export default function FAQ() {
  const [category, setCategory] = useState("All");
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    document.title = `FAQ | ${SITE.name}`;
    window.scrollTo(0, 0);
  }, []);

  const visible = FAQS.map((f, i) => ({ ...f, id: `faq-${i}` })).filter(
    (f) => category === "All" || f.cat === category,
  );

  return (
    <main className="min-h-screen bg-[#F9F6ED] pb-24 pt-32">
      <div className="mx-auto max-w-4xl px-6">
        <header className="mb-10 max-w-2xl">
          <h1
            className={`${heading} text-5xl font-semibold text-[#06503A] md:text-6xl`}
          >
            Frequently asked questions
          </h1>
          <p className="mt-5 text-base leading-7 text-[#202020]/75">
            Quick answers about ordering, delivery, returns and your fragrances.
            Cannot find what you need? Contact us below.
          </p>
        </header>

        <div
          role="group"
          aria-label="Filter questions by topic"
          className="mb-8 flex flex-wrap gap-2"
        >
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => {
                setCategory(c);
                setOpenId(null);
              }}
              className={`rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B790] ${
                category === c
                  ? "border-[#06503A] bg-[#06503A] text-[#F9F6ED]"
                  : "border-[#06503A]/25 text-[#06503A] hover:border-[#06503A]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="border-t border-[#06503A]/15">
          {visible.map((f) => (
            <Item
              key={f.id}
              id={f.id}
              item={f}
              open={openId === f.id}
              onToggle={() => setOpenId(openId === f.id ? null : f.id)}
            />
          ))}
        </div>

        <aside className="mt-16 rounded-2xl bg-[#06503A] p-8 text-[#F9F6ED]">
          <h2 className={`${heading} text-3xl font-semibold`}>
            Still need help?
          </h2>
          <p className="mt-2 max-w-md text-[15px] leading-7 text-[#F9F6ED]/80">
            Message us with your order number and we will get back to you as
            soon as we can.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={SITE.whatsappUrl}
              className="rounded-full bg-[#E0B790] px-6 py-3 text-sm font-semibold text-[#202020] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F9F6ED]"
            >
              Chat on WhatsApp
            </a>
            <a
              href={`mailto:${SITE.email}`}
              className="rounded-full border border-[#F9F6ED]/40 px-6 py-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B790]"
            >
              Email us
            </a>
          </div>
        </aside>
      </div>
    </main>
  );
}
