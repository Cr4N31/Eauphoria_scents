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
  [
    ["Perfumes", "/shop?category=perfumes"],
    ["Oil perfumes", "/shop?category=oil-perfumes"],
    ["Diffusers", "/shop?category=diffusers"],
    ["Humidifiers", "/shop?category=humidifiers"],
    ["Candles", "/shop?category=scented-candles"],
  ],
  [
    ["FAQ", "/faq"],
    ["Customer service", "/customer-service"],
    ["Track order", "/track-order"],
    ["Contact", "/contact"],
  ],
];
const link =
  "text-sm hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4";

function Footer() {
  const { contact } = useStore();
  const info = { ...DEFAULT_CONTACT, ...(contact || {}) };

  return (
    <FlowSection as="footer" className="bg-forest text-cream">
      <div className="wrap py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/"
            aria-label="Eauphoria Scents home"
            className="self-start text-sm uppercase tracking-[0.3em]"
          >
            Eauphoria
          </Link>
          {columns.map((items, i) => (
            <nav key={i} aria-label={i ? "Support" : "Collections"}>
              <ul className="space-y-2">
                {items.map(([name, to]) => (
                  <li key={to}>
                    <Link to={to} className={link}>
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="flex flex-col items-start gap-2 lg:items-end">
            <a
              href={contactEmailHref(info.email)}
              className={`${link} break-all`}
            >
              {info.email}
            </a>
            <a href={contactPhoneHref(info.phone)} className={link}>
              {info.phone}
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-cream/15 pt-5 text-xs text-cream/70">
          <span className="mr-auto">
            © {new Date().getFullYear()} Eauphoria Scents
          </span>
          {POLICY_LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="hover:underline">
              {l.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={openConsentSettings}
            className="cursor-pointer hover:underline"
          >
            Consent settings
          </button>
        </div>
      </div>
    </FlowSection>
  );
}

export default Footer;
