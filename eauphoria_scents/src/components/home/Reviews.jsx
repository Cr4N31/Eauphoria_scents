import { useRef } from "react";
import { useStore } from "../../context/StoreContext";

function Stars({ rating, className = "" }) {
  return (
    <div
      role="img"
      aria-label={`${rating} out of 5 stars`}
      className={`flex gap-0.5 text-[#06503A] ${className}`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          aria-hidden="true"
          viewBox="0 0 20 20"
          className={`h-3.5 w-3.5 fill-current ${i < rating ? "" : "opacity-20"}`}
        >
          <path d="M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L1.4 7.8l6-.8L10 1.5z" />
        </svg>
      ))}
    </div>
  );
}

function Avatar({ src, name }) {
  const initials = String(name || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return src ? (
    <img
      src={src}
      alt=""
      loading="lazy"
      className="h-10 w-10 rounded-full object-cover"
    />
  ) : (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 items-center justify-center rounded-full bg-[#06503A]/10 text-xs font-medium text-[#06503A]"
    >
      {initials}
    </span>
  );
}

function ArrowButton({ direction, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "prev" ? "Previous reviews" : "Next reviews"}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-[#06503A]/20 text-[#06503A] transition-colors hover:bg-[#06503A] hover:text-[#F8F0E4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06503A]"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className={`h-4 w-4 fill-none stroke-current ${direction === "prev" ? "rotate-180" : ""}`}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 10h12M11 5l5 5-5 5" />
      </svg>
    </button>
  );
}

function Reviews() {
  const { reviews } = useStore();
  const scroller = useRef(null);

  const scrollByPage = (dir) => {
    const el = scroller.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollBy({
      left: dir * el.clientWidth * 0.9,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const count = reviews.length;
  const average = count
    ? (
        reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / count
      ).toFixed(1)
    : null;

  return (
    <section
      aria-labelledby="reviews-heading"
      className="rounded-t-4xl bg-[#F8F0E4] px-5 py-16 sm:px-10 md:py-24 lg:px-16"
    >
      <div className="mx-auto max-w-[1240px]">
        {/* Heading and controls */}
        <div className="flex items-end justify-between gap-6">
          <div>
            <h1
              id="reviews-heading"
              className="font-heading text-4xl uppercase font-normal leading-[1.05] tracking-tight text-[#06503A] md:text-5xl"
            >
              What clients say about us
            </h1>
            {average && (
              <p className="mt-4 flex items-center gap-2.5 font-sans text-sm text-[#06503A]/70">
                <Stars rating={Math.round(Number(average))} />
                {average} from {count} {count === 1 ? "review" : "reviews"}
              </p>
            )}
          </div>

          <div
            className={`flex shrink-0 gap-2 ${count <= 2 ? "sm:hidden" : ""}`}
          >
            <ArrowButton direction="prev" onClick={() => scrollByPage(-1)} />
            <ArrowButton direction="next" onClick={() => scrollByPage(1)} />
          </div>
        </div>

        {/* Horizontal scroller */}
        <div
          ref={scroller}
          tabIndex={0}
          role="region"
          aria-label="Client reviews"
          className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 pb-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06503A]/40 sm:-mx-10 sm:gap-5 sm:px-10 lg:mx-0 lg:px-0"
          style={{ scrollbarWidth: "none", scrollPaddingInline: "1.25rem" }}
        >
          {reviews.map((r) => (
            <figure
              key={r.id || r.name}
              className="flex min-h-[280px] shrink-0 basis-[86%] snap-start flex-col justify-between rounded-[28px] bg-white/60 p-7 sm:basis-[calc(50%-10px)] sm:p-9"
            >
              <div>
                <Stars rating={r.rating} />
                <blockquote className="mt-6 max-w-[34ch] font-heading text-2xl leading-[1.3] text-[#06503A] sm:text-[28px]">
                  {r.text}
                </blockquote>
              </div>

              <figcaption className="mt-8 flex items-center gap-3">
                <Avatar src={r.avatar} name={r.name} />
                <span className="font-sans text-sm text-neutral-800">
                  {r.name}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Reviews;
