import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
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
      className="bg-[#F9F6ED] px-4 pb-14 pt-32 sm:px-8 sm:pb-20 sm:pt-36 lg:px-12"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-9 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
        <div className="max-w-2xl">
          <p className="font-sans text-[10px] uppercase tracking-[0.28em] text-[#06503A]/75">
            The Eauphoria fragrance journal
          </p>
          <h1 className="mt-5 font-heading text-5xl font-medium leading-[0.98] text-[#06503A] sm:text-6xl lg:text-7xl">
            The art of wearing fragrance.
          </h1>
          <p className="mt-5 max-w-lg font-sans text-sm leading-relaxed text-neutral-600 sm:text-base">
            Learn how a scent unfolds, find the notes that feel like you, and
            make fragrance part of your own daily ritual.
          </p>
          <Link
            to="/shop"
            className="mt-7 inline-flex items-center gap-3 border-b border-[#06503A]/40 pb-2 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#06503A] transition-colors hover:border-[#E0B790] hover:text-[#06503A]/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06503A]"
          >
            Explore the collection
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <div className="relative isolate aspect-[4/3] min-h-64 overflow-hidden bg-[#E0B790]/20 md:aspect-[4/5] md:min-h-[30rem]">
          <img
            ref={imageRef}
            src="/assets/Roja Parfums Danger, Pour Homme 1.png"
            alt="A refined fragrance bottle in warm light"
            onLoad={() => setImageLoaded(true)}
            className={`guide-image-fade absolute inset-0 size-full object-cover object-[50%_38%] ${
              imageLoaded ? "is-loaded" : ""
            }`}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#06503A]/55 via-transparent to-transparent"
          />
          <p className="absolute bottom-4 left-4 font-sans text-[9px] uppercase tracking-[0.24em] text-white/90 sm:bottom-6 sm:left-6">
            Eauphoria Scents &middot; The fragrance guide
          </p>
        </div>
      </div>
    </FlowSection>
  );
}

export default GuideHero;
