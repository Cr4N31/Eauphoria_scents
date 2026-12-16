import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Mail,
  Phone,
} from "lucide-react";
import {
  DEFAULT_CONTACT,
  contactEmailHref,
  contactPhoneHref,
  useStore,
} from "../context/StoreContext";

const INQUIRY_TYPES = [
  "Fragrance recommendations",
  "Product details or availability",
  "Order support",
  "Returns and exchanges",
  "Wholesale or partnerships",
  "Something else",
];

const SCENT_PROFILES = [
  "Floral",
  "Fresh and citrus",
  "Woody or oud",
  "Warm and amber",
  "Sweet and gourmand",
  "I'm still exploring",
];

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  inquiryType: "",
  scentProfile: "",
  productOrOrder: "",
  message: "",
};

const labelClass = "mb-2 block font-sans text-xs font-medium text-neutral-800";
const fieldClass =
  "w-full rounded-lg border border-[#E0B790]/40 bg-[#E0B790]/15 px-3.5 py-3 font-sans text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition focus:border-[#E0B790] focus:bg-white focus:ring-2 focus:ring-[#E0B790]/50";

function Field({ label, id, children }) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
    </div>
  );
}

/**
 * Custom dropdown. Calls onChange with a synthetic { target: { name, value } }
 * so it works with the same handleChange as the native inputs.
 */
function Select({
  id,
  name,
  value,
  onChange,
  options,
  placeholder,
  required = false,
  clearLabel,
}) {
  const items = clearLabel
    ? [
        { label: clearLabel, value: "" },
        ...options.map((o) => ({ label: o, value: o })),
      ]
    : options.map((o) => ({ label: o, value: o }));

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  const selectedIndex = items.findIndex((item) => item.value === value);
  const selectedItem = value ? items[selectedIndex] : null;

  const openList = () => {
    setActive(Math.max(selectedIndex, 0));
    setOpen(true);
  };

  const choose = (item) => {
    onChange({ target: { name, value: item.value } });
    setOpen(false);
    buttonRef.current?.focus();
  };

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [open]);

  // Keep the active option visible while using the keyboard
  useEffect(() => {
    if (!open) return;
    document
      .getElementById(`${id}-opt-${active}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, open, id]);

  const handleKeyDown = (e) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) openList();
        else setActive((i) => Math.min(i + 1, items.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) openList();
        else setActive((i) => Math.max(i - 1, 0));
        break;
      case "Home":
        if (open) {
          e.preventDefault();
          setActive(0);
        }
        break;
      case "End":
        if (open) {
          e.preventDefault();
          setActive(items.length - 1);
        }
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (!open) openList();
        else choose(items[active]);
        break;
      case "Escape":
        if (open) {
          e.preventDefault();
          setOpen(false);
        }
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
    }
  };

  return (
    <div ref={rootRef} className="relative">
      {/* Keeps the field name and native required validation */}
      <input
        tabIndex={-1}
        aria-hidden="true"
        name={name}
        value={value}
        required={required}
        onChange={() => {}}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
      />

      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        className={`${fieldClass} flex items-center justify-between gap-3 text-left ${
          open ? "border-[#E0B790] bg-white ring-2 ring-[#E0B790]/50" : ""
        }`}
      >
        <span
          className={selectedItem ? "text-neutral-900" : "text-neutral-400"}
        >
          {selectedItem ? selectedItem.label : placeholder}
        </span>
        <span
          aria-hidden="true"
          className={`grid size-6 shrink-0 place-items-center rounded-full transition ${
            open
              ? "bg-[#06503A] text-[#F9F6ED]"
              : "bg-[#E0B790]/40 text-[#06503A]"
          }`}
        >
          <ChevronDown
            className={`size-3.5 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      <ul
        id={`${id}-list`}
        role="listbox"
        aria-labelledby={id}
        className={`absolute left-0 right-0 top-full z-20 mt-2 max-h-64 origin-top overflow-auto rounded-2xl border border-[#E0B790]/60 bg-[#F9F6ED] p-1.5 shadow-[0_18px_40px_-12px_rgba(6,80,58,0.3)] transition duration-150 ${
          open
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible -translate-y-1 scale-95 opacity-0"
        }`}
      >
        {items.map((item, index) => {
          const isSelected = item.value === value;
          const isActive = index === active;
          return (
            <li
              key={item.label}
              id={`${id}-opt-${index}`}
              role="option"
              aria-selected={isSelected}
              onMouseEnter={() => setActive(index)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(item)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 font-sans text-sm transition-colors ${
                isActive ? "bg-[#E0B790]/35 text-[#06503A]" : "text-neutral-800"
              } ${isSelected ? "font-medium" : ""}`}
            >
              <span className={item.value === "" ? "text-neutral-500" : ""}>
                {item.label}
              </span>
              {isSelected && item.value !== "" && (
                <Check
                  aria-hidden="true"
                  className="size-4 shrink-0 text-[#06503A]"
                />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function Contact() {
  const { contact } = useStore();
  const info = { ...DEFAULT_CONTACT, ...(contact || {}) };
  const [form, setForm] = useState(INITIAL_FORM);
  const [emailPrompt, setEmailPrompt] = useState(false);

  const contactCards = [
    {
      icon: Phone,
      title: info.phoneTitle,
      lines: [
        {
          text: info.phone,
          href: contactPhoneHref(info.phone),
        },
      ],
    },
    {
      icon: Clock,
      title: info.hoursTitle,
      lines: [{ text: info.hoursWeekday }, { text: info.hoursWeekend }],
    },
    {
      icon: Mail,
      title: info.emailTitle,
      lines: [
        {
          text: info.email,
          href: contactEmailHref(info.email),
        },
      ],
    },
  ];

  const handleChange = (event) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
    setEmailPrompt(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const body = [
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      `Phone: ${form.phone || "Not provided"}`,
      `Inquiry: ${form.inquiryType}`,
      `Scent profile: ${form.scentProfile || "Not specified"}`,
      `Product or order: ${form.productOrOrder || "Not specified"}`,
      "",
      form.message,
    ].join("\n");
    const params = new URLSearchParams({
      subject: `Eauphoria Scents: ${form.inquiryType}`,
      body,
    });

    window.location.href = `${contactEmailHref(info.email)}?${params.toString()}`;
    setEmailPrompt(true);
  };

  return (
    <main className="min-h-screen bg-[#F9F6ED] text-neutral-900">
      <div className="mx-auto max-w-5xl px-4 pb-20 pt-32 sm:px-8 sm:pb-28 sm:pt-40">
        {/* Hero */}
        <header>
          <span className="inline-block rounded-full font-script text-xl font-medium text-sand">
            {info.eyebrow}
          </span>
          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-12">
            <h1 className="max-w-2xl font-heading text-5xl font-medium leading-[1.02] tracking-tighter text-[#06503A] sm:text-6xl lg:text-7xl">
              {info.heading}
            </h1>
            <p className="max-w-xs font-sans text-sm leading-relaxed text-neutral-700 md:text-right">
              {info.subtext}
            </p>
          </div>
        </header>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-10 rounded-3xl border border-[#E0B790]/40 bg-white/50 p-5 sm:p-8"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Your name" id="name">
              <input
                id="name"
                name="name"
                type="text"
                required
                autoComplete="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your full name"
                className={fieldClass}
              />
            </Field>

            <Field label="Email address" id="email">
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={fieldClass}
              />
            </Field>

            <Field label="Phone number (optional)" id="phone">
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="For a call or WhatsApp reply"
                className={fieldClass}
              />
            </Field>

            <Field label="How can we help?" id="inquiryType">
              <Select
                id="inquiryType"
                name="inquiryType"
                required
                value={form.inquiryType}
                onChange={handleChange}
                options={INQUIRY_TYPES}
                placeholder="Choose a topic"
              />
            </Field>

            <Field label="Scent profile you enjoy (optional)" id="scentProfile">
              <Select
                id="scentProfile"
                name="scentProfile"
                value={form.scentProfile}
                onChange={handleChange}
                options={SCENT_PROFILES}
                placeholder="Select a scent family"
                clearLabel="No preference"
              />
            </Field>

            <Field
              label="Product name or order number (optional)"
              id="productOrOrder"
            >
              <input
                id="productOrOrder"
                name="productOrOrder"
                type="text"
                value={form.productOrOrder}
                onChange={handleChange}
                placeholder="What are you asking about?"
                className={fieldClass}
              />
            </Field>

            <div className="sm:col-span-2">
              <Field label="Your message" id="message">
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell us what you’re looking for, or share the notes and scents you usually enjoy."
                  className={`${fieldClass} resize-y`}
                />
              </Field>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5">
              <button
                type="submit"
                className="rounded-full bg-[#06503A] px-6 py-3 font-sans text-sm font-medium text-white transition hover:bg-[#06503A]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B790]"
              >
                Email your inquiry
              </button>
              <span
                aria-hidden="true"
                className="grid size-11 place-items-center rounded-full bg-[#06503A] text-[#F9F6ED]"
              >
                <ArrowUpRight className="size-4" />
              </span>
            </div>
            <p
              role="status"
              aria-live="polite"
              className="font-sans text-xs text-[#06503A]"
            >
              {emailPrompt &&
                `Your email app should open with your message. If it doesn’t, email ${info.email}.`}
            </p>
          </div>
        </form>

        {/* Divider */}
        <div
          aria-hidden="true"
          className="mx-auto mt-14 h-px max-w-xl bg-gradient-to-r from-transparent via-[#E0B790] to-transparent"
        />

        {/* Contact info */}
        <section
          aria-label="Other ways to reach us"
          className="mt-12 grid gap-10 text-center sm:grid-cols-3"
        >
          {contactCards.map(({ icon: Icon, title, lines }) => (
            <div key={title} className="flex flex-col items-center">
              <span className="grid size-14 place-items-center rounded-full bg-[#E0B790]/30 text-[#06503A]">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h2 className="mt-5 font-heading text-lg font-medium text-[#06503A]">
                {title}
              </h2>
              <ul className="mt-2 space-y-1 font-sans text-sm text-neutral-700">
                {lines.map(({ text, href }) => (
                  <li key={text}>
                    {href ? (
                      <a
                        href={href}
                        className="transition hover:text-[#06503A]"
                      >
                        {text}
                      </a>
                    ) : (
                      text
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
