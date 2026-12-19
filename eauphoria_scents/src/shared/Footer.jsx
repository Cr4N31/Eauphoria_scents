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
    title: "Quick link",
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
  "font-sans text-xs text-white/75 transition-colors hover:text-[#E0B790] focus-visible:text-[#E0B790] focus-visible:outline-none";

const columnTitleClass = "font-serif text-lg text-[#E0B790]";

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
    <div className="mx-auto max-w-2xl px-4 py-14 text-center sm:py-16">
      <span className="font-script text-3xl text-[#E0B790] sm:text-4xl">
        Newsletter
      </span>
      <h2 className="mt-1 text-balance font-serif text-3xl uppercase leading-tight tracking-wide text-white sm:text-5xl">
        Subscribe to our newsletter
      </h2>

      <form
        onSubmit={handleSubmit}
        className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center"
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
          className="w-full border border-white/15 bg-white/5 px-4 py-3 font-sans text-xs text-white placeholder:text-white/60 focus:border-[#E0B790] focus:outline-none sm:w-72"
        />
        <button
          type="submit"
          className="bg-[#E0B790] px-8 py-3 font-sans text-xs font-semibold text-[#1a1209] transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B790]"
        >
          Subscribe
        </button>
      </form>

      <p
        role="status"
        aria-live="polite"
        className="mt-3 min-h-5 font-sans text-xs text-[#E0B790]"
      >
        {subscribed ? "Thanks for subscribing!" : ""}
      </p>
    </div>
  );
}

function FooterLogo() {
  return (
    <div className="flex flex-col items-center text-center">
      <Link
        to="/"
        aria-label="Eauphoria Scents home"
        className="inline-flex flex-col items-center leading-none text-white"
      >
        <span className="relative font-serif text-3xl uppercase tracking-[0.12em] sm:text-4xl">
          Eauphoria
          <sup className="absolute -right-4 top-0 text-xs tracking-normal">
            ®
          </sup>
        </span>
        <span className="mt-2 font-serif text-sm uppercase tracking-[0.3em] text-white/85 sm:text-base">
          Scents
        </span>
      </Link>
      <span
        aria-hidden="true"
        className="mt-5 h-px w-28 bg-gradient-to-r from-transparent via-[#E0B790] to-transparent"
      />
    </div>
  );
}

function Footer() {
  const { contact } = useStore();
  const info = { ...DEFAULT_CONTACT, ...(contact || {}) };

  return (
    <FlowSection as="footer" className="bg-black text-white">
      <Newsletter />

      <div className="border-t border-white/15">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8 lg:px-12">
          <FooterLogo />

          <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1fr_1fr_1fr_1.3fr]">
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

            <div>
              <h3 className={columnTitleClass}>Contact with us</h3>
              <ul className="mt-4 space-y-3">
                <li>
                  <a
                    href={contactPhoneHref(info.phone)}
                    className={`${linkClass} flex items-center gap-2.5`}
                  >
                    <Phone
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-[#E0B790]"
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
                      className="size-3.5 shrink-0 text-[#E0B790]"
                    />
                    {info.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-4 sm:flex-row sm:justify-between sm:px-8 lg:px-12">
          <p className="font-sans text-xs text-white/75">
            © {new Date().getFullYear()} Eauphoria Scents. All rights reserved.
          </p>

          <nav
            aria-label="Legal"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
          >
            {POLICY_LINKS.map((l) => (
              <Link key={l.to} to={l.to} className={linkClass}>
                {l.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={openConsentSettings}
              className={`${linkClass} cursor-pointer`}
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
