import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";

// First item is the large 2x2 tile. "Others" now lives in the "All collections" link.
const categories = [
  {
    name: "Oil perfumes",
    description: "Concentrated fragrance made to stay close.",
    href: "/shop?category=oil-perfumes",
    image: "/assets/img/oilperfumes.webp",
    tint: "bg-[#E4DCEA]",
  },
  {
    name: "Perfumes",
    description: "Signature scents for every side of you.",
    href: "/shop?category=perfumes",
    image: "/assets/img/perfume.png",
    tint: "bg-[#EBCFC0]",
  },
  {
    name: "Diffusers",
    description: "A softer, more welcoming atmosphere for home.",
    href: "/shop?category=diffusers",
    image: "/assets/img/diffuser.png",
    tint: "bg-[#D9D2C0]",
  },
  {
    name: "Humidifiers",
    description: "Refresh your space with a touch of fragrance.",
    href: "/shop?category=humidifiers",
    image: "/assets/img/humidifier.png",
    tint: "bg-[#D3C3D9]",
  },
  {
    name: "Candles",
    description: "Warm light and lasting fragrance.",
    href: "/shop?category=scented-candles",
    image: "/assets/img/scented_candles.png",
    tint: "bg-[#EBDDC2]",
  },
];

function CatalogPreview() {
  return (
    <section
      aria-labelledby="catalog-preview-title"
      className="bg-[#F9F6ED] py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        {/* Heading row */}
        <div className="mb-9 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-[#06503A]">
              Shop by type
            </p>
            <h2
              id="catalog-preview-title"
              className="mt-3 font-serif text-[clamp(2.25rem,4.4vw,3.5rem)] font-medium leading-[1.05] text-[#06503A]"
            >
              Find your format
            </h2>
          </div>
          <Link
            to="/shop"
            className="font-sans text-sm text-[#06503A] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06503A]"
          >
            All collections →
          </Link>
        </div>

        {/* Bento: 2 cols on mobile, 4 cols x 2 rows on desktop */}
        <div className="grid auto-rows-[200px] grid-cols-2 gap-4 md:auto-rows-[250px] md:grid-cols-4">
          {categories.map((category, index) => {
            const isBig = index === 0;

            return (
              <Link
                key={category.name}
                to={category.href}
                aria-label={`Explore ${category.name}`}
                className={`group relative block overflow-hidden rounded-[20px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06503A] ${
                  category.tint
                } ${isBig ? "col-span-2 row-span-2" : ""}`}
              >
                <img
                  src={category.image}
                  alt=""
                  loading="lazy"
                  className={`absolute inset-0 size-full object-contain mix-blend-multiply transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none ${
                    isBig ? "p-10 pb-20" : "p-5 pb-14"
                  }`}
                />

                <span className="absolute bottom-[18px] left-[22px] right-[22px] flex items-center gap-2.5 font-serif text-[#06503A]">
                  <span className={isBig ? "text-3xl" : "text-2xl"}>
                    {category.name}
                  </span>
                  {isBig ? (
                    <span className="font-sans text-xs tracking-wide opacity-80">
                      Made to stay close →
                    </span>
                  ) : (
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 -translate-x-1 translate-y-1 opacity-0 transition duration-500 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none"
                    />
                  )}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default CatalogPreview;
