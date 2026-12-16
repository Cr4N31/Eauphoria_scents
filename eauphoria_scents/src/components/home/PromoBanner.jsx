import { Link } from "react-router";
import { useStore } from "../../context/StoreContext";

// Irregular edge for the brush-stroke tagline background.
const BRUSH_SHAPE =
  "[clip-path:polygon(0%_20%,3%_5%,10%_12%,20%_0%,35%_8%,50%_2%,65%_10%,80%_0%,92%_8%,100%_18%,97%_45%,100%_70%,94%_100%,80%_90%,65%_100%,50%_92%,35%_100%,20%_90%,8%_100%,2%_80%,5%_55%)]";

function PromoBanner() {
  const { promoBanner, promoBannerReady } = useStore();

  // Never show hardcoded demo assets while waiting for Firebase / cache.
  if (!promoBannerReady || !promoBanner) {
    return (
      <section aria-hidden="true" className="px-4 py-8 sm:px-8 sm:py-10">
        <div className="relative mx-auto max-w-6xl overflow-hidden bg-[#f1e3d3]">
          <div className="min-h-[24rem] animate-pulse bg-[#efe4d6]/80" />
        </div>
      </section>
    );
  }

  const banner = promoBanner;

  return (
    <section
      aria-labelledby="promo-banner-heading"
      className="px-4 py-8 sm:px-8 sm:py-10"
    >
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden bg-[#f1e3d3]">
        {banner.backgroundImage ? (
          <img
            src={banner.backgroundImage}
            alt=""
            loading="eager"
            decoding="async"
            className="absolute inset-0 -z-10 size-full object-cover"
          />
        ) : null}

        <div className="grid items-center gap-6 px-6 py-10 sm:px-12 lg:min-h-[24rem] lg:grid-cols-2 lg:py-12">
          <div className="max-w-xl">
            <span className="relative inline-block px-7 py-2.5">
              <span
                aria-hidden="true"
                className={`absolute inset-0 ${BRUSH_SHAPE}`}
                style={{ backgroundColor: banner.taglineBg || "#06503A" }}
              />
              <span
                className="relative font-script text-xl sm:text-2xl"
                style={{ color: banner.taglineText || "#FFFFFF" }}
              >
                {banner.tagline}
              </span>
            </span>

            <h2
              id="promo-banner-heading"
              className="mt-5 text-balance font-heading text-3xl uppercase leading-[1.1] text-[#06503A] sm:text-4xl"
            >
              {banner.heading}
            </h2>

            <p className="mt-4 max-w-md font-sans text-sm leading-relaxed text-neutral-700">
              {banner.description}
            </p>

            <Link
              to={banner.ctaHref || "/shop"}
              className="mt-7 inline-block border border-[#06503A] px-8 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#06503A] transition hover:bg-[#06503A] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06503A]"
            >
              {banner.ctaLabel || "Shop now"}
            </Link>
          </div>

          <div className="flex justify-center lg:justify-end">
            {banner.bottleImage ? (
              <img
                src={banner.bottleImage}
                alt={banner.bottleAlt || "Fragrance bottle"}
                loading="eager"
                decoding="async"
                className="max-h-64 w-auto rotate-[20deg] bg-transparent object-contain drop-shadow-[0_25px_30px_rgba(60,30,10,0.35)] sm:max-h-80 lg:max-h-[22rem]"
              />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export default PromoBanner;
