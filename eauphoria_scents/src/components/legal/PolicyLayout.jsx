import { useEffect, useState } from "react";
import { Link } from "react-router";
import { SITE, POLICY_LINKS } from "../../data/siteInfo";

const heading = "font-['Cormorant_Garamond',serif]";

export function P({ children }) {
  return (
    <p className="mb-4 text-[15px] leading-7 text-[#202020]/80">{children}</p>
  );
}

export function UL({ children }) {
  return (
    <ul className="mb-4 list-disc space-y-2 pl-5 text-[15px] leading-7 text-[#202020]/80 marker:text-[#E0B790]">
      {children}
    </ul>
  );
}

export function SubHeading({ children }) {
  return (
    <h3 className={`${heading} mb-2 mt-6 text-xl font-semibold text-[#06503A]`}>
      {children}
    </h3>
  );
}

const linkClass =
  "text-[#06503A] underline decoration-[#E0B790] decoration-2 underline-offset-4 hover:decoration-[#06503A]";

export function A({ to, href, children }) {
  if (to)
    return (
      <Link to={to} className={linkClass}>
        {children}
      </Link>
    );
  return (
    <a href={href} className={linkClass}>
      {children}
    </a>
  );
}

export function ContactBlock() {
  return (
    <div className="rounded-xl border border-[#06503A]/15 bg-white/60 p-5 text-[15px] leading-7 text-[#202020]/80">
      <p className="font-semibold text-[#06503A]">{SITE.name}</p>
      <p>
        Email: <A href={`mailto:${SITE.email}`}>{SITE.email}</A>
      </p>
      <p>
        Phone and WhatsApp: <A href={`tel:${SITE.phoneIntl}`}>{SITE.phone}</A>
      </p>
      <p>{SITE.address}</p>
    </div>
  );
}

export default function PolicyLayout({ title, intro, sections }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    document.title = `${title} | ${SITE.name}`;
    window.scrollTo(0, 0);
  }, [title]);

  useEffect(() => {
    const els = sections
      .map((s) => document.getElementById(s.id))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  return (
    <main className="min-h-screen bg-[#F9F6ED] pb-24 pt-32">
      <div className="mx-auto max-w-6xl px-6">
        <header className="mb-14 max-w-2xl">
          <h1
            className={`${heading} text-5xl font-semibold text-[#06503A] md:text-6xl`}
          >
            {title}
          </h1>
          <p className="mt-5 text-base leading-7 text-[#202020]/75">{intro}</p>
          <p className="mt-3 text-sm text-[#202020]/55">
            Last updated {SITE.lastUpdated}
          </p>
        </header>

        <div className="grid gap-16 lg:grid-cols-[230px_1fr]">
          <nav
            aria-label="On this page"
            className="hidden self-start lg:sticky lg:top-28 lg:block"
          >
            <ul className="space-y-1 border-l border-[#06503A]/15">
              {sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className={`-ml-px block border-l-2 py-1.5 pl-4 text-sm transition-colors ${
                      active === s.id
                        ? "border-[#E0B790] font-semibold text-[#06503A]"
                        : "border-transparent text-[#202020]/60 hover:text-[#06503A]"
                    }`}
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="max-w-2xl">
            {sections.map((s) => (
              <section key={s.id} id={s.id} className="mb-12 scroll-mt-28">
                <h2
                  className={`${heading} mb-4 text-3xl font-semibold text-[#06503A]`}
                >
                  {s.title}
                </h2>
                {s.body}
              </section>
            ))}

            <nav
              aria-label="Related pages"
              className="mt-16 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#06503A]/15 pt-6"
            >
              {POLICY_LINKS.map((l) => (
                <A key={l.to} to={l.to}>
                  {l.label}
                </A>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </main>
  );
}
