import { Link } from "react-router";
// Hardcode your assets here. Use a transparent PNG/WebP for the bottle.
import bottleImage from "/assets/img/transparent_asset.png";
import backgroundImage from "/assets/img/background.avif";

const TAGLINE = "Fine Fragrance Collection";
const HEADING = "Contemporary fragrances designed for everyday elegance";
const DESCRIPTION =
  "A curated range of premium fine fragrances, crafted for those who appreciate modern perfumery with a refined, long-lasting character.";
const CTA_LABEL = "Shop now";
const CTA_HREF = "/shop";

// Irregular edge for the brush-stroke tagline background.
const BRUSH_SHAPE =
  "[clip-path:polygon(0%_20%,3%_5%,10%_12%,20%_0%,35%_8%,50%_2%,65%_10%,80%_0%,92%_8%,100%_18%,97%_45%,100%_70%,94%_100%,80%_90%,65%_100%,50%_92%,35%_100%,20%_90%,8%_100%,2%_80%,5%_55%)]";

function PromoBanner() {
  return (
    <section
      aria-labelledby="promo-banner-heading"
      className="px-4 py-8 sm:px-8 sm:py-10"
    >
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden bg-[#f1e3d3]">
        <img
          src={backgroundImage}
          alt=""
          loading="lazy"
          className="absolute inset-0 -z-10 size-full object-cover"
        />

        <div className="grid items-center gap-6 px-6 py-10 sm:px-12 lg:min-h-[24rem] lg:grid-cols-2 lg:py-12">
          <div className="max-w-xl">
            <span className="relative inline-block px-7 py-2.5">
              <span
                aria-hidden="true"
                className={`absolute inset-0 bg-[#06503A] ${BRUSH_SHAPE}`}
              />
              <span className="relative font-script text-xl text-white sm:text-2xl">
                {TAGLINE}
              </span>
            </span>

            <h2
              id="promo-banner-heading"
              className="mt-5 text-balance font-heading text-3xl uppercase leading-[1.1] text-[#06503A] sm:text-4xl"
            >
              {HEADING}
            </h2>

            <p className="mt-4 max-w-md font-sans text-sm leading-relaxed text-neutral-700">
              {DESCRIPTION}
            </p>

            <Link
              to={CTA_HREF}
              className="mt-7 inline-block border border-[#06503A] px-8 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#06503A] transition hover:bg-[#06503A] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06503A]"
            >
              {CTA_LABEL}
            </Link>
          </div>

          <div className="flex justify-center lg:justify-end">
            <img
              src={bottleImage}
              alt="Amber fragrance bottle"
              loading="lazy"
              className="max-h-64 w-auto rotate-[20deg] object-contain drop-shadow-[0_25px_30px_rgba(60,30,10,0.35)] sm:max-h-80 lg:max-h-[22rem]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default PromoBanner;
