import { useRef } from "react";
import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { useScrollReveal } from "../../hooks/useScrollReveal";

function About() {
  const sectionRef = useRef(null);
  useScrollReveal(sectionRef);

  return (
    <section id="about" ref={sectionRef} data-scroll-reveal className="scroll-reveal relative isolate overflow-hidden bg-[#e8f0e7] py-20 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 -top-28 -z-10 size-[32rem] rounded-full bg-[#71956b]/20 blur-3xl"
      />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-16 px-6 lg:grid-cols-2">
        {/* Image */}
        <div data-scroll-reveal style={{ "--reveal-delay": "0ms" }} className="relative scroll-reveal">
          <img
            src="/images/about.jpg"
            alt="A curated selection of Eauphoria Scents fragrances"
            className="aspect-[4/5] w-full rounded-t-full object-cover"
          />
          <div className="absolute -bottom-4 -right-4 -z-10 h-full w-full rounded-t-full border border-[#71956b]/60" />
        </div>

        {/* Content */}
        <div data-scroll-reveal style={{ "--reveal-delay": "120ms" }} className="scroll-reveal">
          <p className="font-sans text-xs uppercase tracking-[0.3em] text-[#64834f]">
            Our story
          </p>
          <h2 className="mt-4 font-serif text-5xl leading-tight text-bg">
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
            className="inline-flex w-fit items-center gap-2 mt-12 pb-2 border-b border-[#64834f] font-sans text-lg text-[#425d3c] hover:text-bg hover:border-bg transition hover:gap-3"
          >
            Explore the shop{" "}
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default About;
