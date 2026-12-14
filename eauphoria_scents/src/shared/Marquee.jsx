const items = [
  "Body sprays",
  "Natural scents",
  "Luxury perfumes",
  "Expertly selected",
  "Long lasting",
  "Deodorants",
];

function Marquee() {
  return (
    <section
      aria-label="Highlights"
      className="marquee group overflow-hidden border-y border-[#06503A]/15 py-4"
    >
      <div className="marquee-track flex w-max">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1}
            className="flex shrink-0 items-center"
          >
            {items.map((s) => (
              <li
                key={s}
                className="flex items-center whitespace-nowrap text-[11px] font-light uppercase tracking-[0.35em] text-[#06503A] sm:text-xs"
              >
                <span className="px-8 sm:px-12">{s}</span>
                <span
                  aria-hidden="true"
                  className="block h-1 w-1 rotate-45 bg-[#06503A]/40"
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

export default Marquee;
