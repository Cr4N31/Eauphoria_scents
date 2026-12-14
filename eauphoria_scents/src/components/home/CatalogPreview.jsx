import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";

const categories = [
  {
    name: "Perfumes",
    description: "Signature scents for every side of you.",
    href: "/shop?category=perfumes",
    image: "/assets/img/perfume.png",
  },
  {
    name: "Oil perfumes",
    description: "Concentrated fragrance made to stay close.",
    href: "/shop?category=oil-perfumes",
    image: "/assets/img/oilperfumes.webp",
  },
  {
    name: "Diffusers",
    description: "A softer, more welcoming atmosphere for home.",
    href: "/shop?category=diffusers",
    image: "/assets/img/diffuser.png",
  },
  {
    name: "Humidifiers",
    description: "Refresh your space with a touch of fragrance.",
    href: "/shop?category=humidifiers",
    image: "/assets/img/humidifier.png",
  },
  {
    name: "Candles",
    description: "Warm light and lasting fragrance.",
    href: "/shop?category=scented-candles",
    image: "/assets/img/scented_candles.png",
  },
  {
    name: "Others",
    description: "Explore our full range of products.",
    href: "/shop",
    image: "/assets/img/perfumes-isolated.png",
  },
];

const SLIDE_INTERVAL = 5000;

// Staggered fade-up for the text inside the active slide.
const textMotion = (isCurrent) =>
  `transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${
    isCurrent ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
  }`;
const delay = (isCurrent, ms) => ({
  transitionDelay: isCurrent ? `${ms}ms` : "0ms",
});

function CatalogPreview() {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Autoplay drives ONLY the big panel. The tiles never read `current`.
  useEffect(() => {
    if (
      isPaused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setCurrent((c) => (c + 1) % categories.length);
    }, SLIDE_INTERVAL);

    return () => window.clearTimeout(timeoutId);
  }, [isPaused, current]);

  // Pause only for a real mouse or keyboard focus, so a tap on touch never freezes autoplay.
  const pauseHandlers = {
    onPointerEnter: (e) => {
      if (e.pointerType === "mouse") setIsPaused(true);
    },
    onPointerLeave: (e) => {
      if (e.pointerType === "mouse") setIsPaused(false);
    },
    onFocus: (e) => {
      if (e.target.matches(":focus-visible")) setIsPaused(true);
    },
    onBlur: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setIsPaused(false);
    },
  };

  return (
    <section
      aria-labelledby="catalog-preview-title"
      className="relative isolate overflow-hidden bg-[#F9F6ED] px-4 py-10 sm:px-8 sm:py-14"
    >
      <style>{`
        @keyframes catalog-progress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        .catalog-progress-fill {
          animation: catalog-progress ${SLIDE_INTERVAL}ms linear forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .catalog-progress-fill { animation: none; transform: scaleX(1); }
        }
      `}</style>

      <h2 id="catalog-preview-title" className="sr-only">
        Browse the catalog
      </h2>

      <div className="mx-auto max-w-7xl">
        {/* Static tiles: plain links, no slideshow state */}
        <div className="grid flex  grid-cols-3 gap-x-3 gap-y-7 md:grid-cols-6 md:gap-x-5">
          {categories.map((category) => (
            <Link
              key={category.name}
              to={category.href}
              aria-label={`Explore ${category.name}`}
              className="group block focus-visible:outline-none"
            >
              <div className="relative aspect-square overflow-hidden bg-[#f4f2ec] transition-colors duration-500 group-hover:bg-[#ebe8df] group-focus-visible:ring-1 group-focus-visible:ring-[#06503A] group-focus-visible:ring-offset-4">
                <img
                  src={category.image}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 size-full object-contain p-4 mix-blend-multiply transition-transform duration-700 ease-out group-hover:-translate-y-1 group-hover:scale-110"
                />
              </div>

              <div className="mt-3 flex items-center justify-between gap-1">
                <span className="font-sans text-[10px] uppercase tracking-[0.16em] text-[#06503A] sm:text-[11px]">
                  {category.name}
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 shrink-0 -translate-x-1 translate-y-1 text-[#06503A] opacity-0 transition duration-500 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
                />
              </div>
              <span
                aria-hidden="true"
                className="mt-2 block h-px origin-left scale-x-0 bg-[#06503A] transition-transform duration-500 ease-out group-hover:scale-x-100"
              />
            </Link>
          ))}
        </div>

        {/* Slideshow panel */}
        <div
          id="catalog-preview-panel"
          role="region"
          aria-roledescription="carousel"
          aria-label="Catalog category slideshow"
          {...pauseHandlers}
          className="relative mt-10 h-[32rem] overflow-hidden bg-[#f4f2ec] sm:mt-14 lg:h-[26rem]"
        >
          {categories.map((category, index) => {
            const isCurrent = index === current;

            return (
              <div
                key={category.name}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${categories.length}: ${category.name}`}
                aria-hidden={!isCurrent}
                className={`absolute inset-0 grid grid-rows-[1fr_auto] transition-opacity duration-700 ease-out motion-reduce:transition-none lg:grid-cols-2 lg:grid-rows-1 ${
                  isCurrent ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                {/* Product */}
                <div className="relative order-1 min-h-0 lg:order-2">
                  <img
                    src={category.image}
                    alt=""
                    className={`absolute inset-0 size-full object-contain p-10 mix-blend-multiply transition-transform duration-[1400ms] ease-out motion-reduce:transition-none lg:p-12 ${
                      isCurrent ? "scale-100" : "scale-[1.06]"
                    }`}
                  />
                </div>

                {/* Text */}
                <div className="relative z-10 order-2 flex flex-col justify-center px-6 pb-8 sm:px-10 lg:order-1 lg:py-16">
                  <p
                    style={delay(isCurrent, 150)}
                    className={`font-sans text-[11px] uppercase tracking-[0.24em] text-[#06503A] ${textMotion(isCurrent)}`}
                  >
                    Eauphoria catalog
                  </p>
                  <h3
                    style={delay(isCurrent, 250)}
                    className={`mt-3 font-serif text-4xl text-[#06503A] sm:text-6xl ${textMotion(isCurrent)}`}
                  >
                    {category.name}
                  </h3>
                  <p
                    style={delay(isCurrent, 350)}
                    className={`mt-4 max-w-sm font-sans text-sm leading-relaxed text-neutral-600 ${textMotion(isCurrent)}`}
                  >
                    {category.description}
                  </p>
                  <div
                    style={delay(isCurrent, 450)}
                    className={`mt-7 ${textMotion(isCurrent)}`}
                  >
                    <Link
                      to={category.href}
                      tabIndex={isCurrent ? 0 : -1}
                      aria-label={`Explore ${category.name}`}
                      className="group/link inline-flex items-center gap-4 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#06503A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06503A]"
                    >
                      Explore
                      <span
                        aria-hidden="true"
                        className="h-px w-10 bg-[#06503A] transition-[width] duration-500 ease-out group-hover/link:w-16"
                      />
                      <ArrowUpRight
                        aria-hidden="true"
                        className="-ml-3 size-4 transition-transform duration-500 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                      />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Progress lines double as slide controls */}
          <div className="absolute left-6 top-5 z-20 flex gap-1 sm:left-10 sm:top-8">
            {categories.map((category, index) => {
              const isCurrent = index === current;
              return (
                <button
                  key={category.name}
                  type="button"
                  aria-label={`Show ${category.name}`}
                  aria-current={isCurrent}
                  onClick={() => setCurrent(index)}
                  className="group/dot py-3 focus-visible:outline-none"
                >
                  <span className="relative block h-px w-8 overflow-hidden bg-[#06503A]/20 transition-colors group-hover/dot:bg-[#06503A]/40 group-focus-visible/dot:bg-[#06503A]/60">
                    {isCurrent && (
                      <span
                        key={isPaused ? "paused" : "playing"}
                        className={`absolute inset-0 origin-left bg-[#06503A] ${
                          isPaused ? "" : "catalog-progress-fill"
                        }`}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default CatalogPreview;
