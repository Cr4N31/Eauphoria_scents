import { useRef } from "react";
import { Link } from "react-router";
import FlowSection from "../../shared/FlowSection";
import ScrollThread from "../../shared/ScrollThread";

// Replace the default with your real portrait, or pass <About portrait={url} />
function About({
  portrait = "/assets/Luxury Niche Perfume Inspired by Ivysaur _ Botanical Green Fragrance Aesthetic _ 1.png",
}) {
  const boxRef = useRef(null);
  const createRef = useRef(null);
  const storyRef = useRef(null);
  const presenceRef = useRef(null);

  return (
    <section
      aria-labelledby="about-title"
      className="bg-mist py-12 text-forest sm:py-16 md:py-24"
    >
      <FlowSection delay={0.04}>
        <div
          ref={boxRef}
          className="relative isolate mx-auto w-full max-w-[1320px] px-5 sm:px-10 lg:px-[86px]"
        >
          <ScrollThread
            containerRef={boxRef}
            fromRef={createRef}
            viaRef={storyRef}
            toRef={presenceRef}
          />
          <p className="text-sm">About Eauphoria</p>
          <h2
            id="about-title"
            className="display mx-auto mt-6 max-w-[800px] text-balance text-center text-[clamp(1.75rem,5.5vw,3.6rem)] leading-[1.25]"
          >
            We{" "}
            <span ref={createRef} className="script text-[1.35em] leading-none">
              Create
            </span>{" "}
            not just a perfume, but a{" "}
            <span ref={storyRef} className="script text-[1.35em] leading-none">
              Story
            </span>{" "}
            that stays on your skin
          </h2>

          <div className="mt-10 grid items-end gap-8 md:mt-12 md:grid-cols-[minmax(0,2fr)_3fr] md:gap-10 lg:grid-cols-[340px_1fr] lg:gap-16">
            <div className="arch mx-auto aspect-[4/5] w-full max-w-[260px] overflow-hidden rounded-t-full bg-[#304a41] sm:max-w-[340px]">
              <img
                src={portrait}
                alt=""
                loading="lazy"
                className="size-full object-cover"
                onError={(e) => (e.currentTarget.style.display = "none")}
              />
            </div>
            <div className="text-center md:text-left">
              <p className="mx-auto max-w-[520px] text-base leading-7 md:mx-0">
                We sell all types of scents, crafted for those who prefer to be
                seen. Perfumes, oils, diffusers, humidifiers and candles, chosen
                to complete your presence.
              </p>
              <h3 className="display mx-auto mt-8 max-w-[680px] text-[clamp(1.5rem,3.2vw,2.6rem)] md:mx-0">
                Eauphoria is about{" "}
                <span
                  ref={presenceRef}
                  className="script text-[1.35em] leading-none"
                >
                  Presence
                </span>{" "}
                and feeling
              </h3>
              <Link
                to="/shop"
                className="btn-line mt-6 inline-flex min-h-11 items-center border border-current px-6 text-sm"
              >
                Visit the shop
              </Link>
            </div>
          </div>
        </div>
      </FlowSection>
    </section>
  );
}

export default About;
