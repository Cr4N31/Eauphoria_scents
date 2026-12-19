import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getConsent, saveConsent } from "../utils/consent";

const heading = "font-['Cormorant_Garamond',serif]";

function Toggle({ id, label, description, checked, onChange, disabled }) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start justify-between gap-4 py-3"
    >
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        <span className="block text-xs leading-5 text-[#F9F6ED]/70">
          {description}
        </span>
      </span>
      <span className="relative mt-1 shrink-0">
        <input
          id={id}
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="block h-6 w-11 rounded-full bg-[#F9F6ED]/25 transition-colors peer-checked:bg-[#E0B790] peer-disabled:opacity-60 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#F9F6ED]" />
        <span className="pointer-events-none absolute left-1 top-1 h-4 w-4 rounded-full bg-[#F9F6ED] transition-transform peer-checked:translate-x-5 peer-checked:bg-[#06503A]" />
      </span>
    </label>
  );
}

export default function ConsentPanel() {
  const [open, setOpen] = useState(false);
  const [manage, setManage] = useState(false);
  const [prefs, setPrefs] = useState({ preferences: false, analytics: false });

  useEffect(() => {
    const existing = getConsent();
    if (!existing) setOpen(true);

    const reopen = () => {
      const current = getConsent();
      setPrefs({
        preferences: Boolean(current?.preferences),
        analytics: Boolean(current?.analytics),
      });
      setManage(true);
      setOpen(true);
    };
    window.addEventListener("open-consent-settings", reopen);
    return () => window.removeEventListener("open-consent-settings", reopen);
  }, []);

  const finish = (choices) => {
    saveConsent(choices);
    setOpen(false);
    setManage(false);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-title"
      className="fixed inset-x-4 bottom-4 z-50 rounded-2xl bg-[#06503A] p-6 text-[#F9F6ED] shadow-2xl sm:right-auto sm:max-w-md"
    >
      <h2 id="consent-title" className={`${heading} text-2xl font-semibold`}>
        Your consent choices
      </h2>
      <p className="mt-2 text-sm leading-6 text-[#F9F6ED]/80">
        We use essential cookies to run the store. With your permission we also
        use optional cookies to remember your preferences and understand how the
        site is used. See our{" "}
        <Link
          to="/consent"
          className="underline decoration-[#E0B790] underline-offset-4"
        >
          Consent Policy
        </Link>
        .
      </p>

      {manage && (
        <div className="mt-4 divide-y divide-[#F9F6ED]/15 border-y border-[#F9F6ED]/15">
          <Toggle
            id="cs-essential"
            label="Essential"
            description="Needed for your bag, checkout and security. Always on."
            checked
            disabled
            onChange={() => {}}
          />
          <Toggle
            id="cs-preferences"
            label="Preferences"
            description="Remember your wishlist and shop filters."
            checked={prefs.preferences}
            onChange={(v) => setPrefs((p) => ({ ...p, preferences: v }))}
          />
          <Toggle
            id="cs-analytics"
            label="Analytics"
            description="Help us see which pages are useful."
            checked={prefs.analytics}
            onChange={(v) => setPrefs((p) => ({ ...p, analytics: v }))}
          />
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {manage ? (
          <button
            type="button"
            onClick={() => finish(prefs)}
            className="rounded-full bg-[#E0B790] px-5 py-2.5 text-sm font-semibold text-[#202020] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F9F6ED]"
          >
            Save choices
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => finish({ preferences: true, analytics: true })}
              className="rounded-full bg-[#E0B790] px-5 py-2.5 text-sm font-semibold text-[#202020] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F9F6ED]"
            >
              Accept all
            </button>
            <button
              type="button"
              onClick={() => finish({ preferences: false, analytics: false })}
              className="rounded-full border border-[#F9F6ED]/40 px-5 py-2.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B790]"
            >
              Reject optional
            </button>
            <button
              type="button"
              onClick={() => setManage(true)}
              className="px-3 py-2.5 text-sm underline decoration-[#E0B790] underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B790]"
            >
              Manage
            </button>
          </>
        )}
      </div>
    </div>
  );
}
