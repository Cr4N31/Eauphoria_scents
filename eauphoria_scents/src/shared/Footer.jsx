import { Mail, Phone } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import {
  DEFAULT_CONTACT,
  contactEmailHref,
  contactPhoneHref,
  useStore,
} from "../context/StoreContext";
import FlowSection from "./FlowSection";
import { POLICY_LINKS } from "../data/siteInfo";
import { openConsentSettings } from "../utils/consent";

const columns = [
  {
    title: "Quick links",
    links: [
      { name: "Shop", href: "/shop" },
      { name: "Cart", href: "/cart" },
      { name: "Guide", href: "/guide" },
      { name: "Track order", href: "/track-order" },
    ],
  },
  {
    title: "Collection",
    links: [
      { name: "Perfumes", href: "/shop?category=perfumes" },
      { name: "Oil perfumes", href: "/shop?category=oil-perfumes" },
      { name: "Diffusers", href: "/shop?category=diffusers" },
      { name: "Humidifiers", href: "/shop?category=humidifiers" },
      { name: "Candles", href: "/shop?category=scented-candles" },
    ],
  },
  {
    title: "Support",
    links: [
      { name: "FAQ", href: "/faq" },
      { name: "Contact", href: "/contact" },
      { name: "Customer service", href: "/customer-service" },
    ],
  },
];

const linkClass =
  "font-sans text-sm text-[#F9F6ED]/70 transition-colors hover:text-[#F9F6ED] focus-visible:text-[#F9F6ED] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E0B790]";

const columnTitleClass = "font-sans text-xs text-[#F9F6ED]/45";

function Newsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    // Hook this up to your newsletter service later.
    setSubscribed(true);
    setEmail("");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_minmax(0,460px)] lg:items-end lg:gap-16">
      <div>
        <h2 className="max-w-md text-balance font-heading text-3xl font-normal leading-[1.1] sm:text-4xl">
          Subscribe to our newsletter
        </h2>
        <p className="mt-3 max-w-sm font-sans text-sm leading-6 text-[#F9F6ED]/65">
          New scents, guides, and offers, sent to your inbox.
        </p>
      </div>

      <div>
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-1.5 rounded-full border border-[#F9F6ED]/25 p-1.5 transition-colors focus-within:border-[#F9F6ED]/60"
        >
          <label htmlFor="footer-newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="footer-newsletter-email"
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (subscribed) setSubscribed(false);
            }}
            placeholder="Enter your email address"
            autoComplete="email"
            className="min-w-0 flex-1 bg-transparent px-4 py-2 font-sans text-sm text-[#F9F6ED] placeholder:text-[#F9F6ED]/45 focus:outline-none"
          />
          <button
            type="submit"
            className="h-10 shrink-0 rounded-full bg-[#F9F6ED] px-6 font-sans text-sm text-[#06503A] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B790]"
          >
            Subscribe
          </button>
        </form>
        <p
          role="status"
          aria-live="polite"
          className="mt-2 min-h-5 px-4 font-sans text-xs text-[#E0B790]"
        >
          {subscribed ? "Thanks for subscribing!" : ""}
        </p>
      </div>
    </div>
  );
}

function Footer() {
  const { contact } = useStore();
  const info = { ...DEFAULT_CONTACT, ...(contact || {}) };

  return (
    <FlowSection as="footer" className="bg-[#F9F6ED] px-3 pb-3 sm:px-6 sm:pb-6">
      <div className="mx-auto max-w-[1280px] rounded-[28px] bg-[#06503A] px-5 py-12 text-[#F9F6ED] sm:rounded-[36px] md:px-14 md:py-16">
        <Newsletter />

        <div className="mt-12 grid gap-12 border-t border-[#F9F6ED]/15 pt-12 lg:grid-cols-[1.1fr_2fr] lg:gap-16">
          {/* Brand and contact */}
          <div>
            <Link
              to="/"
              aria-label="Eauphoria Scents home"
              className="inline-flex flex-col leading-none text-[#F9F6ED] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E0B790]"
            >
              <span className="relative font-heading text-4xl font-normal tracking-tight">
                Eauphoria
                <sup className="absolute -right-4 top-0 font-sans text-xs tracking-normal">
                  ®
                </sup>
              </span>
              <span className="mt-1.5 font-sans text-sm text-[#F9F6ED]/60">
                Scents
              </span>
            </Link>

            <ul className="mt-8 space-y-3">
              <li>
                <a
                  href={contactPhoneHref(info.phone)}
                  className={`${linkClass} flex items-center gap-2.5`}
                >
                  <Phone
                    aria-hidden="true"
                    className="size-4 shrink-0 text-[#E0B790]"
                  />
                  {info.phone}
                </a>
              </li>
              <li>
                <a
                  href={contactEmailHref(info.email)}
                  className={`${linkClass} flex items-center gap-2.5`}
                >
                  <Mail
                    aria-hidden="true"
                    className="size-4 shrink-0 text-[#E0B790]"
                  />
                  {info.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            {columns.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <h3 className={columnTitleClass}>{column.title}</h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.name}>
                      <Link to={link.href} className={linkClass}>
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#F9F6ED]/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-sans text-xs text-[#F9F6ED]/55">
            © {new Date().getFullYear()} Eauphoria Scents. All rights reserved.
          </p>

          <nav
            aria-label="Legal"
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            {POLICY_LINKS.map((l) => (
              <Link key={l.to} to={l.to} className={`${linkClass} !text-xs`}>
                {l.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={openConsentSettings}
              className={`${linkClass} cursor-pointer !text-xs`}
            >
              Consent settings
            </button>
          </nav>
        </div>
      </div>
    </FlowSection>
  );
}

export default Footer;
