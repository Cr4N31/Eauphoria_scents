// Desktop (md+): fanned row, centered, tallest card in the middle, 2D tilt per card.
// Mobile: untouched horizontal snap-scroll, no tilt.
// w / h are the base desktop sizes in px; --k scales them up on larger screens.
const CARDS = [
  {
    label: "Oil perfumes",
    src: "/assets/img/oil-perfume-hero.jfif",
    href: "/shop",
    w: 150,
    h: 220,
    r: -6,
  },
  {
    label: "Diffusers",
    src: "/assets/img/diffusers-hero.jfif",
    href: "/shop",
    w: 170,
    h: 260,
    r: -3,
  },
  {
    label: "Humidifiers",
    src: "/assets/img/humidifier-hero.jfif",
    href: "/shop",
    w: 190,
    h: 310,
    r: 0,
  },
  {
    label: "Perfumes",
    src: "/assets/img/gift.jpg",
    href: "/shop",
    w: 170,
    h: 260,
    r: 3,
  },
  {
    label: "Candles",
    src: "/assets/img/scented-candles.jfif",
    href: "/shop",
    w: 150,
    h: 220,
    r: 6,
  },
];

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#F9F6ED]">
      {/* Adjust pt-* to match your shortened header */}
      <div className="mx-auto flex max-w-[1500px] flex-col items-center px-6 pb-16 pt-28 text-center md:pt-32">
        {/* Headline + annotation */}
        <div className="relative mt-6">
          <h1 className="font-serif text-[clamp(3.25rem,9vw,8rem)] font-normal uppercase leading-[0.95] tracking-tight text-[#06503A]">
            Home Of Luxury Scents
          </h1>

          {/* Top right handwritten note */}
          <div className="pointer-events-none absolute right-0 -top-16 block rotate-[-4deg] md:-top-8 md:right-8">
            <span className="block font-script text-lg leading-none text-[#B99564] md:text-2xl">
              Made to be
              <br />
              noticed
            </span>
            <svg
              viewBox="0 0 80 50"
              className="ml-1 mt-1 h-6 w-12 text-[#B99564] md:ml-4 md:h-10 md:w-16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6 C 30 4, 62 14, 66 40" />
              <path d="M58 34 L66 42 L72 32" />
            </svg>
          </div>
        </div>

        <p className="mt-6 max-w-xl font-sans text-sm leading-relaxed text-[#34312B] md:text-base">
          We sell all types of scents. Crafted for those who prefer to be seen.
        </p>
      </div>

      {/* Card strip: horizontal scroll on mobile, fanned and centered on desktop */}
      <div
        role="region"
        aria-label="Shop scent categories"
        tabIndex={0}
        className="flex snap-x snap-mandatory justify-start gap-3 overflow-x-auto px-6 pb-3 [--k:1] [scrollbar-width:none] [-webkit-overflow-scrolling:touch] md:snap-none md:items-center md:justify-center md:gap-[18px] md:overflow-visible md:px-0 md:py-8 lg:[--k:1.2] xl:[--k:1.4]"
        style={{ scrollPaddingInline: "1.5rem" }}
      >
        {CARDS.map((card) => (
          <a
            key={card.label}
            href={card.href}
            style={{
              "--w": `${card.w}px`,
              "--h": `${card.h}px`,
              "--r": `${card.r}deg`,
            }}
            className="group relative aspect-[3/4] w-[72vw] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-[18px] bg-[#EADBC6] shadow-[0_20px_40px_-20px_rgba(6,80,58,0.35)] transition-transform duration-500 ease-out md:aspect-auto md:w-[calc(var(--w)*var(--k))] md:max-w-none md:h-[calc(var(--h)*var(--k))] md:[transform:rotate(var(--r))] md:hover:[transform:translateY(-8px)_rotate(0deg)_scale(1.04)]"
          >
            <img
              src={card.src}
              alt={card.label}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
            <span className="absolute bottom-3 left-4 text-[10px] uppercase tracking-[0.22em] text-white/90">
              {card.label}
            </span>
          </a>
        ))}
      </div>

      {/* CTA + annotation */}
      <div className="relative mx-auto mt-12 flex max-w-[1500px] flex-col items-center gap-5 px-6 pb-20">
        <div className="relative">
          {/* Handwritten note on the left of the button */}
          <div className="pointer-events-none absolute -left-4 -top-12 block -rotate-6 md:-left-32 md:-top-6">
            <span className="block font-script text-lg leading-none text-[#B99564] md:text-2xl">
              Find yours
            </span>
            <svg
              viewBox="0 0 70 40"
              className="ml-2 h-6 w-10 text-[#B99564] md:ml-6 md:h-8 md:w-14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 4 C 20 30, 40 34, 62 28" />
              <path d="M54 22 L63 28 L53 35" />
            </svg>
          </div>

          <a
            href="/shop"
            className="block rounded-full border border-dashed border-[#B99564] p-1.5"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-[#06503A] px-9 py-3.5 text-white transition-all duration-300 hover:bg-[#043D2C]">
              Shop now
              <span aria-hidden="true">→</span>
            </span>
          </a>
        </div>

        <a
          href="/collections"
          className="border-b border-[#06503A] pb-1 text-sm text-[#06503A] transition-all hover:opacity-70"
        >
          Explore Collections
        </a>
      </div>
    </section>
  );
}

export default Hero;
