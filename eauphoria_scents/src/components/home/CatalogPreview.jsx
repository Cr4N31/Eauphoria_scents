import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import FlowSection from "../../shared/FlowSection";

// [name, slug, image, short line, arch colour]
const categories = [
  [
    "Oil perfumes",
    "oil-perfumes",
    "oilperfumes.webp",
    "Stays close to the skin",
    "bg-[#E4DCEA]",
  ],
  [
    "Perfumes",
    "perfumes",
    "perfume.png",
    "A scent for every side of you",
    "bg-[#EBCFC0]",
  ],
  [
    "Diffusers",
    "diffusers",
    "diffuser.png",
    "A softer, welcoming home",
    "bg-[#D9D2C0]",
  ],
  [
    "Humidifiers",
    "humidifiers",
    "humidifier.png",
    "Fresh air with a touch of scent",
    "bg-[#D3C3D9]",
  ],
  [
    "Candles",
    "scented-candles",
    "scented_candles.png",
    "Warm light, lasting fragrance",
    "bg-[#EBDDC2]",
  ],
];

function CatalogPreview() {
  const listRef = useRef(null);
  // { cardIndex: delayInMs }, a card is visible once it has an entry
  const [revealed, setRevealed] = useState({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // Stagger only the cards that appear together
        const entering = entries.filter((entry) => entry.isIntersecting);
        if (!entering.length) return;

        const batch = {};
        entering.forEach((entry, order) => {
          batch[entry.target.dataset.index] = order * 130;
          observer.unobserve(entry.target);
        });
        setRevealed((prev) => ({ ...prev, ...batch }));
      },
      { threshold: 0.2 },
    );

    Array.from(listRef.current.children).forEach((li) => observer.observe(li));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      aria-labelledby="catalog-preview-title"
      className="overflow-hidden bg-cream py-14 text-forest sm:py-16 md:py-24"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-10 lg:px-[86px]">
        <FlowSection delay={0.4}>
          <div className="mb-10 text-center">
            <h2
              id="catalog-preview-title"
              className="display text-[clamp(1.75rem,3.6vw,2.9rem)]"
            >
              Scent, in{" "}
              <span className="script text-[1.6em] leading-none">
                every form
              </span>
            </h2>
            <Link
              to="/shop"
              className="mt-3 inline-block text-sm underline underline-offset-4"
            >
              All collections
            </Link>
          </div>
        </FlowSection>

        {/* Swipe on phones, 3 across on tablets, staggered row of 5 on desktop */}
        <ul
          ref={listRef}
          className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto overflow-y-hidden px-5 pb-3 sm:mx-0 sm:flex-wrap sm:justify-center sm:gap-y-10 sm:overflow-visible sm:px-0 lg:grid lg:grid-cols-5 lg:items-start lg:pb-0"
        >
          {categories.map(([name, slug, file, line, tint], i) => (
            <li
              key={slug}
              data-index={i}
              className={`shrink-0 basis-[68%] snap-start sm:basis-[calc(33.333%-11px)] ${
                i % 2 ? "lg:mt-14" : ""
              }`}
            >
              {/* This wrapper does the bounce, so hover effects stay instant */}
              <div
                style={{ transitionDelay: `${revealed[i] ?? 0}ms` }}
                className={`transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
                  i in revealed
                    ? "translate-y-0 opacity-100"
                    : "translate-y-12 opacity-0"
                }`}
              >
                <Link
                  to={`/shop?category=${slug}`}
                  className="group block rounded-t-full text-center focus-visible:outline-2 focus-visible:outline-offset-4"
                >
                  <div className="rounded-t-full border border-forest/30 p-2 transition-colors duration-500 group-hover:border-forest">
                    <div
                      className={`aspect-[3/4] overflow-hidden rounded-t-full ${tint}`}
                    >
                      <img
                        src={`/assets/img/${file}`}
                        alt=""
                        loading="lazy"
                        className="size-full object-contain px-4 pb-4 pt-10 mix-blend-multiply transition-transform duration-700 group-hover:scale-110 motion-reduce:transition-none"
                      />
                    </div>
                  </div>
                  <span className="mt-4 flex items-center justify-center gap-1.5 text-lg font-medium">
                    {name}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </span>
                  <span className="mt-1 block text-sm text-forest/75">
                    {line}
                  </span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default CatalogPreview;
