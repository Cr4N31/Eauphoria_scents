import { useRef } from "react";
import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { useScrollReveal } from "../../hooks/useScrollReveal";

const BOTTLE_SRC = "/assets/img/transparent_asset.png";

function About() {
  const sectionRef = useRef(null);
  useScrollReveal(sectionRef);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative isolate overflow-hidden bg-[#e8f0e7] py-16 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 -z-10 size-72 rounded-full bg-[#71956b]/20 blur-3xl sm:-left-28 sm:-top-28 sm:size-[32rem]"
      />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 sm:px-8 lg:grid-cols-2 lg:gap-16">
        {/* Image */}
        <div
          data-scroll-reveal
          style={{ "--reveal-delay": "0ms" }}
          className="scroll-reveal relative mx-auto w-full max-w-xs sm:max-w-sm lg:max-w-none"
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-full bg-gradient-to-b from-[#d3e2d0] to-[#bcd1b8]">
            {/* Inset outline that follows the arch shape */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-t-full border border-[#71956b]/50 sm:inset-4"
            />
            <img
              src={BOTTLE_SRC}
              alt="A curated selection of Eauphoria Scents fragrances"
              width={1128}
              height={1394}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 size-full object-contain p-8 pt-14 sm:p-10 sm:pt-16"
            />
          </div>
        </div>

        {/* Content */}
        <div
          data-scroll-reveal
          style={{ "--reveal-delay": "120ms" }}
          className="scroll-reveal mx-auto w-full max-w-xl text-center lg:text-left"
        >
          <p className="font-sans text-xs uppercase tracking-[0.3em] text-[#64834f]">
            Our story
          </p>
          <h2 className="mt-4 font-serif text-[clamp(1.875rem,9vw,3rem)] leading-tight text-bg">
            One destination for every scent
          </h2>

          <div className="mt-6 space-y-4 font-sans text-[15px] leading-relaxed text-neutral-700">
            <p>
              Eauphoria Scents brings every kind of fragrance together in one
              place, from perfumes and oil perfumes to diffusers and humidifiers
              for your home.
            </p>
            <p>
              Scent is tied to memory and feeling, so everything we carry is
              chosen for the mood it creates, whether that is a warm evening, a
              fresh morning or a quiet moment of luxury.
            </p>
          </div>

          <Link
            to="/shop"
            className="mx-auto mt-8 inline-flex w-fit items-center gap-2 border-b border-[#64834f] pb-2 font-sans text-base text-[#425d3c] transition hover:gap-3 hover:border-bg hover:text-bg sm:mt-10 sm:text-lg lg:mx-0"
          >
            Explore the shop
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default About;
