import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import FlowSection from "../../shared/FlowSection";

function FragranceNotes({ section, reverse, index = 0 }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const imageRef = useRef(null);

  useEffect(() => {
    if (imageRef.current?.complete) setImageLoaded(true);
  }, []);

  return (
    <FlowSection
      as="section"
      delay={Math.min(0.08 + index * 0.06, 0.32)}
      className={`grid items-stretch overflow-hidden border border-[#06503A]/10 bg-white/65 md:grid-cols-2 ${
        reverse ? "md:[&>a]:order-2" : ""
      }`}
    >
      <Link
        to="/shop"
        aria-label={`Explore fragrances: ${section.title}`}
        className="group relative block min-h-64 overflow-hidden bg-[#E0B790]/20 sm:min-h-80"
      >
        <img
          ref={imageRef}
          src={section.image}
          alt={section.imageAlt}
          onLoad={() => setImageLoaded(true)}
          className={`guide-image-fade absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-[1.03] ${
            imageLoaded ? "is-loaded" : ""
          }`}
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#06503A]/40 via-transparent to-transparent"
        />
        <span className="absolute bottom-4 left-4 font-sans text-[10px] uppercase tracking-[0.2em] text-white sm:bottom-6 sm:left-6">
          {String(index + 1).padStart(2, "0")} &middot; Explore scents
        </span>
      </Link>

      <div className="flex flex-col justify-center px-5 py-7 sm:px-8 sm:py-10 lg:px-12 lg:py-14">
        <p className="font-sans text-[10px] uppercase tracking-[0.25em] text-[#06503A]/65">
          {section.eyebrow}
        </p>
        <h2 className="mt-2 font-heading text-3xl font-medium leading-tight text-[#06503A] sm:text-4xl">
          {section.title}
        </h2>
        <p className="mt-3 max-w-lg font-sans text-sm leading-relaxed text-neutral-600">
          {section.description}
        </p>
        <ol className="mt-6">
          {section.notes.map((note, noteIndex) => (
            <li
              key={note.title}
              className="grid grid-cols-[2rem_1fr] gap-3 border-t border-[#06503A]/10 py-4"
            >
              <span className="pt-0.5 font-sans text-[10px] tracking-wide text-[#06503A]/55">
                {String(noteIndex + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-heading text-lg font-medium text-[#06503A] sm:text-xl">
                  {note.title}
                </h3>
                <p className="mt-1 max-w-md font-sans text-xs leading-relaxed text-neutral-600">
                  {note.text}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <Link
          to="/shop"
          className="mt-2 inline-flex w-fit items-center gap-2 font-sans text-[10px] font-medium uppercase tracking-[0.17em] text-[#06503A] transition-colors hover:text-[#06503A]/70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06503A]"
        >
          Find your scent
          <ArrowUpRight aria-hidden="true" className="size-3.5 text-[#E0B790]" />
        </Link>
      </div>
    </FlowSection>
  );
}

export default FragranceNotes;
