import { useEffect, useRef, useState } from "react";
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
      className={`grid items-center gap-5 rounded-2xl border border-white/10 bg-[#292929]/75 p-3 sm:gap-8 sm:p-5 md:grid-cols-2 ${reverse ? "md:[&>a]:order-2" : ""}`}
    >
      <Link to="/shop" aria-label="Explore fragrances in the shop" className="group relative block min-h-52 overflow-hidden rounded-xl bg-[#161616] sm:min-h-64">
        <img ref={imageRef} src={section.image} alt={section.imageAlt} onLoad={() => setImageLoaded(true)} className={`guide-image-fade absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${imageLoaded ? "is-loaded" : ""}`} />
        <span className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <span className="absolute bottom-3 left-3 rounded-full border border-white/45 bg-black/30 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-white backdrop-blur">Explore scents</span>
      </Link>
      <div className="py-2 sm:py-3">
        <p className="text-[9px] uppercase tracking-[0.3em] text-[#E0B790]">{section.eyebrow}</p>
        <h2 className="mt-1 font-serif text-2xl font-normal tracking-tight text-[#f3f0e9] sm:text-3xl">{section.title}</h2>
        <p className="mt-2 max-w-lg text-[11px] leading-relaxed text-white/60 sm:text-xs">{section.description}</p>
        <ul className="mt-4 space-y-3 sm:mt-5 sm:space-y-4">
          {section.notes.map((note) => (
            <li key={note.title} className="flex gap-3">
              <span aria-hidden="true" className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#E0B790] text-[11px] text-[#06503A]">✦</span>
              <div>
                <h3 className="text-xs font-medium text-white/90 sm:text-sm">{note.title}</h3>
                <p className="mt-0.5 max-w-md text-[10px] leading-relaxed text-white/55 sm:text-[11px]">{note.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </FlowSection>
  );
}

export default FragranceNotes;
