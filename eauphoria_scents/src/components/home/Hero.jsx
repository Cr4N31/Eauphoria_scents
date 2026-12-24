import { ArrowUpRight } from "lucide-react";
import { motion as Motion, useReducedMotion } from "motion/react";
import { Link } from "react-router";

// BACKGROUND IMAGE SPOT: use the clean photo (no text or header on it).
const HERO_BG = "/background/bg.jpg";

// Shows behind the photo, and on its own until the file is in place.
const FALLBACK =
  "linear-gradient(90deg,#07120d 0%,#0d2a1f 22%,#8fb7a3 45%,#9dc2af 65%,#173a2b 100%)";

const PRODUCT_HREF = "/shop?search=Lueur%20de%20Toi";

const EASE = [0.22, 1, 0.36, 1];

// Start and end states for the entrance.
const FADE_UP = [
  { opacity: 0, y: 16 },
  { opacity: 1, y: 0 },
];
const RISE = [
  { clipPath: "inset(100% 0% 0% 0%)", y: "0.35em" },
  { clipPath: "inset(-10% 0% -10% 0%)", y: "0em" },
];
const WIPE = [
  { clipPath: "inset(0% 100% 0% 0%)" },
  { clipPath: "inset(0% 0% 0% 0%)" },
];

function Hero() {
  const reduceMotion = useReducedMotion();

  // Visitors who prefer reduced motion get the finished layout straight away.
  const enter = ([from, to], delay, duration = 0.9) => ({
    initial: reduceMotion ? false : from,
    animate: to,
    transition: { delay, duration, ease: EASE },
  });

  return (
    <section className="relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-[#0d2a1f] font-['Instrument_Sans'] text-[#F2EEE6]">
      {/* 1. Photo fades in and settles back */}
      <Motion.div
        {...enter(
          [
            { opacity: 0, scale: 1.08 },
            { opacity: 1, scale: 1 },
          ],
          0,
          1.8,
        )}
        className="absolute inset-0 -z-20 bg-cover bg-[position:72%_center] md:bg-center"
        style={{ backgroundImage: `url("${HERO_BG}"), ${FALLBACK}` }}
      />

      {/* Bottom shade so the headline stays readable on phones */}
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-black/60 to-transparent md:hidden" />

      {/* 2. Guide lines draw downwards */}
      <div aria-hidden="true" className="pointer-events-none hidden md:block">
        {["left-1/4", "left-[78%]"].map((position, i) => (
          <Motion.span
            key={position}
            {...enter([{ scaleY: 0 }, { scaleY: 1 }], 0.3 + i * 0.15, 1.4)}
            className={`absolute inset-y-0 w-px origin-top bg-white/15 ${position}`}
          />
        ))}
      </div>

      {/* 4. Intro, then button */}
      <div className="absolute left-5 top-[120px] w-[262px] lg:left-10 lg:top-[140px]">
        <Motion.p
          {...enter(FADE_UP, 1.3)}
          className="text-[15px] leading-[1.7]"
        >
          Eauphoria is a fragrance house for perfumes, oils, diffusers and
          candles, chosen for lasting impressions and everyday luxury.
        </Motion.p>
        <Motion.div {...enter(FADE_UP, 1.45)} className="mt-[26px]">
          <Link
            to="/shop"
            className="inline-flex h-12 items-center border border-white/55 px-7 text-xs font-medium uppercase tracking-[0.04em] transition hover:bg-[#F2EEE6] hover:text-[#06503A]"
          >
            Shop now
          </Link>
        </Motion.div>
      </div>

      {/* 3. Headline rises, then the cream block wipes across */}
      <h1 className="absolute bottom-8 left-5 whitespace-nowrap font-['Instrument_Serif'] text-[clamp(3.5rem,7.22vw,8.5rem)] uppercase leading-[0.9] md:bottom-10 lg:left-10">
        <Motion.span {...enter(RISE, 0.5)} className="mb-2 block">
          The scent
        </Motion.span>
        <span className="flex items-baseline gap-[0.17em]">
          <Motion.span {...enter(RISE, 0.65)}>Of</Motion.span>
          <Motion.span
            {...enter(WIPE, 0.95)}
            className="relative -my-[0.15em] bg-[#F2EEE6] px-[0.15em] leading-[1.2] text-[#06503A]"
          >
            Presence
          </Motion.span>
        </span>
      </h1>

      {/* 5. Featured product card arrives last */}
      <Motion.div
        {...enter(FADE_UP, 1.65)}
        className="absolute bottom-[42px] right-10 hidden w-[180px] md:block"
      >
        <Link to={PRODUCT_HREF} className="group block">
          {/* Crop of the hero photo. Adjust size/position to reframe the bottle. */}
          <span
            aria-hidden="true"
            className="relative block h-[150px] bg-[#8fb7a3]"
            style={{
              backgroundImage: `url("${HERO_BG}")`,
              backgroundSize: "432px auto",
              backgroundPosition: "-182px -57px",
            }}
          >
            <span className="absolute bottom-0 right-0 grid size-9 place-items-center bg-[#F2EEE6] text-[#06503A] transition group-hover:bg-[#06503A] group-hover:text-[#F2EEE6]">
              <ArrowUpRight className="size-4" />
            </span>
          </span>
          <span className="mt-3 block text-[13px] leading-5">
            Lueur de Toi
            <br />
            Extrait de parfum, 75 ml
          </span>
        </Link>
      </Motion.div>
    </section>
  );
}

export default Hero;
