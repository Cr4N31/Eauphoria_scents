import { useEffect, useRef, useState } from "react";
import FlowSection from "../../shared/FlowSection";

function GuideHero() {
  const [imageLoaded, setImageLoaded] = useState(false);
  const imageRef = useRef(null);

  useEffect(() => {
    if (imageRef.current?.complete) setImageLoaded(true);
  }, []);

  return (
    <FlowSection
      as="section"
      className="relative isolate flex min-h-[33rem] items-end overflow-hidden px-4 pb-9 pt-28 sm:min-h-[40rem] sm:px-8 sm:pb-12 lg:min-h-[44rem] lg:px-12"
    >
      <img
        ref={imageRef}
        src="/assets/Roja Parfums Danger, Pour Homme 1.png"
        alt="A warm amber fragrance, close in the light"
        onLoad={() => setImageLoaded(true)}
        className={`guide-image-fade guide-hero-image absolute inset-0 -z-20 h-full w-full object-cover object-[50%_38%] ${imageLoaded ? "is-loaded" : ""}`}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(15,14,13,.28)_0%,rgba(20,20,20,.12)_33%,#202020_100%)]"
      />
      <div className="mx-auto w-full max-w-6xl">
        <p className="mb-2 text-[10px] uppercase tracking-[0.32em] text-white/70">
          The Eauphoria journal
        </p>
        <h1 className="font-serif text-5xl leading-none tracking-tight sm:text-7xl">
          Guide
        </h1>
        <p className="mt-4 max-w-xl text-xs leading-relaxed text-white/75 sm:text-sm">
          Discover the fragrance notes, moods, and little rituals that make a
          scent your own. A thoughtful guide to finding the feeling you want to
          carry with you.
        </p>
      </div>
    </FlowSection>
  );
}

export default GuideHero;
