import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { useScrollReveal } from "../../hooks/useScrollReveal";

const categories = [
  {
    name: "Perfumes",
    eyebrow: "Personal fragrance",
    description: "Find a signature scent for every side of you.",
    image: "/assets/img/perfume.png",
    href: "/shop?category=perfumes",
    tone: "bg-[#e9eee6]",
    imageClass: "h-56 sm:h-72",
  },
  {
    name: "Oil perfumes",
    eyebrow: "Made to stay close",
    description: "Concentrated fragrance in a personal, easy-to-carry form.",
    image: "/assets/img/oilperfumes.webp",
    href: "/shop?category=oil-perfumes",
    tone: "bg-[#eee9df]",
    imageClass: "h-48 sm:h-60",
  },
  {
    name: "Diffusers",
    eyebrow: "Scent for your space",
    description: "Bring a softer, more welcoming atmosphere home.",
    image: "/assets/img/diffuser.png",
    href: "/shop?category=diffusers",
    tone: "bg-[#e8edee]",
    imageClass: "h-52 sm:h-64",
  },
];

function CatalogPreview() {
  const sectionRef = useRef(null);
  useScrollReveal(sectionRef);

  return (
    <section
      ref={sectionRef}
      data-scroll-reveal
      aria-labelledby="catalog-preview-title"
      className="relative isolate overflow-hidden bg-[#f2f3ec] px-5 py-20 sm:px-8 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-36 top-1/3 -z-10 size-[30rem] rounded-full bg-[#71956b]/15 blur-3xl"
      />
      <div className="mx-auto max-w-6xl">
        <div
          data-scroll-reveal
          style={{ "--reveal-delay": "0ms" }}
          className="mb-10 flex flex-col gap-5 scroll-reveal sm:mb-14 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="max-w-xl">
            <p className="font-sans text-xs uppercase tracking-[0.28em] text-[#64834f]">
              Find your kind of scent
            </p>
            <h2
              id="catalog-preview-title"
              className="mt-3 font-serif text-4xl text-[#26382b] sm:text-5xl"
            >
              A scent for every space
            </h2>
            <p className="mt-4 max-w-lg font-sans text-sm leading-relaxed text-neutral-600 sm:text-base">
              Explore fragrances to wear and scents that make your space feel
              like yours.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex w-fit items-center gap-2 border-b border-[#64834f] pb-2 font-sans text-sm text-[#425d3c] transition hover:gap-3"
          >
            Explore the shop{" "}
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3 md:items-center md:gap-6">
          {categories.map((category, index) => (
            <Link
              key={category.name}
              to={category.href}
              aria-label={`Explore ${category.name}`}
              data-scroll-reveal
              style={{ "--reveal-delay": `${(index + 1) * 100}ms` }}
              className={`scroll-reveal group relative flex min-h-[27rem] flex-col justify-between overflow-hidden rounded-[2rem] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#64834f] sm:min-h-[31rem] sm:p-7 ${category.tone} ${index === 1 ? "md:my-8" : ""}`}
            >
              <span
                aria-hidden="true"
                className="absolute -right-10 -top-10 size-48 rounded-full bg-white/50 blur-3xl"
              />
              <span className="relative flex flex-1 items-center justify-center">
                <img
                  src={category.image}
                  alt=""
                  loading="lazy"
                  className={`${category.imageClass} max-w-full object-contain transition-transform duration-500 group-hover:scale-105`}
                />
              </span>
              <span className="relative mt-5 flex items-end justify-between gap-3">
                <span>
                  <span className="block font-sans text-[10px] uppercase tracking-[0.2em] text-[#64834f] sm:text-xs">
                    {category.eyebrow}
                  </span>
                  <span className="mt-2 block font-serif text-3xl text-[#26382b] sm:text-4xl">
                    {category.name}
                  </span>
                  <span className="mt-2 block max-w-xs font-sans text-xs leading-relaxed text-neutral-600 sm:text-sm">
                    {category.description}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center rounded-full border border-[#64834f]/50 text-[#425d3c] transition group-hover:translate-x-1 group-hover:-translate-y-1"
                >
                  <ArrowUpRight className="size-4" />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CatalogPreview;
