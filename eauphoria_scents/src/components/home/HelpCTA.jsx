import {
  DEFAULT_CONTACT,
  contactEmailHref,
  contactPhoneHref,
  useStore,
} from "../../context/StoreContext";

function HelpCta() {
  const { contact } = useStore();
  const info = { ...DEFAULT_CONTACT, ...(contact || {}) };

  return (
    <section
      aria-labelledby="help-title"
      className="bg-cream py-16 text-forest"
    >
      <div className="wrap grid items-center gap-8 md:grid-cols-[1fr_auto]">
        <h2
          id="help-title"
          className="display max-w-[280px] text-[clamp(2rem,3.6vw,2.9rem)]"
        >
          Need help choosing?
        </h2>
        <div className="flex flex-col items-start">
          <p className="script text-5xl sm:text-6xl">Talk to us</p>
          <p className="mt-4 text-[15px]">
            Tell us what you like to smell like and we’ll suggest a scent.
          </p>
          <a href={contactEmailHref(info.email)} className="btn-line mt-4">
            Email us
          </a>
          <a
            href={contactPhoneHref(info.phone)}
            className="mt-4 text-[15px] hover:underline"
          >
            {info.phone}
          </a>
        </div>
      </div>
    </section>
  );
}

export default HelpCta;
