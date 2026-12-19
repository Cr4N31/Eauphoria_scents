import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, ChevronDown } from "lucide-react";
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

const labelClass = "mb-2 block font-sans text-xs text-neutral-600";
const fieldClass =
  "w-full rounded-xl border border-[#06503A]/15 bg-white px-4 py-3 font-sans text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition hover:border-[#06503A]/30 focus:border-[#06503A] focus:ring-4 focus:ring-[#06503A]/10";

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
          open ? "border-[#06503A] ring-4 ring-[#06503A]/10" : ""
        }`}
      >
        <span
          className={selectedItem ? "text-neutral-900" : "text-neutral-400"}
        >
          {selectedItem ? selectedItem.label : placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 shrink-0 text-neutral-500 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <ul
        id={`${id}-list`}
        role="listbox"
        aria-labelledby={id}
        className={`absolute left-0 right-0 top-full z-20 mt-2 max-h-64 origin-top overflow-auto rounded-2xl border border-[#06503A]/10 bg-white p-1.5 shadow-[0_16px_40px_-16px_rgba(6,80,58,0.25)] transition duration-150 ${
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
                isActive
                  ? "bg-[#06503A]/[0.06] text-[#06503A]"
                  : "text-neutral-800"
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
  const { contact, submitContactInquiry } = useStore();
  const info = { ...DEFAULT_CONTACT, ...(contact || {}) };
  const [form, setForm] = useState(INITIAL_FORM);
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const contactDetails = [
    {
      title: info.phoneTitle,
      lines: [{ text: info.phone, href: contactPhoneHref(info.phone) }],
    },
    {
      title: info.emailTitle,
      lines: [{ text: info.email, href: contactEmailHref(info.email) }],
    },
    {
      title: info.hoursTitle,
      lines: [{ text: info.hoursWeekday }, { text: info.hoursWeekend }],
    },
  ];

  const handleChange = (event) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
    if (status) setStatus("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setStatus("");
    try {
      await submitContactInquiry(form);
      setForm(INITIAL_FORM);
      setStatus(
        "Thank you, your message was sent. Our team will get back to you soon.",
      );
    } catch (err) {
      setStatus(
        err?.message ||
          "Could not send your message. Please try again or email us directly.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F9F6ED] text-neutral-900">
      <div className="mx-auto max-w-6xl px-5 pb-24 pt-32 sm:px-8 sm:pb-32 sm:pt-40">
        <div className="grid items-start gap-14 lg:grid-cols-[320px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-24 lg:gap-y-16">
          {/* Heading */}
          <header className="lg:col-start-1 lg:row-start-1">
            <p className="font-sans text-sm text-[#06503A]/60">
              {info.eyebrow}
            </p>
            <h1 className="mt-4 font-heading text-4xl font-normal leading-[1.08] tracking-tight text-[#06503A] sm:text-5xl">
              {info.heading}
            </h1>
            <p className="mt-5 max-w-sm font-sans text-sm leading-6 text-neutral-600">
              {info.subtext}
            </p>
          </header>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-start-2 lg:row-span-2 lg:row-start-1"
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

              <Field
                label="Scent profile you enjoy (optional)"
                id="scentProfile"
              >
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
                    rows={6}
                    required
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us what you’re looking for, or share the notes and scents you usually enjoy."
                    className={`${fieldClass} resize-y`}
                  />
                </Field>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#06503A] pl-7 pr-6 font-sans text-sm text-[#F9F6ED] transition-colors hover:bg-[#083f30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06503A] disabled:opacity-60"
              >
                {submitting ? "Sending…" : "Send inquiry"}
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </button>
              <p
                role="status"
                aria-live="polite"
                className="font-sans text-xs text-[#06503A]"
              >
                {status}
              </p>
            </div>
          </form>

          {/* Contact details */}
          <section
            aria-label="Other ways to reach us"
            className="lg:col-start-1 lg:row-start-2"
          >
            <dl className="divide-y divide-[#06503A]/10 border-y border-[#06503A]/10">
              {contactDetails.map(({ title, lines }) => (
                <div key={title} className="py-5">
                  <dt className="font-sans text-xs text-neutral-500">
                    {title}
                  </dt>
                  <dd className="mt-1.5 space-y-0.5 font-sans text-sm text-neutral-800">
                    {lines.map(({ text, href }) => (
                      <div key={text}>
                        {href ? (
                          <a
                            href={href}
                            className="transition-colors hover:text-[#06503A]"
                          >
                            {text}
                          </a>
                        ) : (
                          text
                        )}
                      </div>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </main>
  );
}
