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

function ArrowButton({ direction, onClick, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "prev" ? "Previous reviews" : "Next reviews"}
      className={`flex size-11 items-center justify-center rounded-full border border-[#06503A] text-[#06503A] transition-colors hover:bg-[#06503A] hover:text-[#F9F6ED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06503A] ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className={`size-4 fill-none stroke-current ${direction === "prev" ? "rotate-180" : ""}`}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 10h12M11 5l5 5-5 5" />
      </svg>
    </button>
  );
}

// A review can carry a customer screenshot (WhatsApp, DM, Instagram).
// Without one, it falls back to a text card in the same shape.
function ProofCard({ review }) {
  const { name, city, product, text, rating, screenshot } = review;
  const caption = [name, city, product].filter(Boolean).join(" · ");

  return (
    <figure className="m-0 shrink-0 basis-[82%] snap-start sm:basis-[calc(50%-12px)] lg:basis-[calc(33.333%-16px)]">
      {screenshot ? (
        <div className="aspect-[3/4] overflow-hidden rounded-[20px] bg-[#EFE9DA]">
          <img
            src={screenshot}
            alt={`Message from ${name}${product ? ` about ${product}` : ""}`}
            loading="lazy"
            className="size-full object-cover object-top"
          />
        </div>
      ) : (
        <div className="flex aspect-[3/4] flex-col justify-between rounded-[20px] bg-[#EFE9DA] p-7">
          {rating ? <Stars rating={rating} /> : <span />}
          <blockquote className="font-serif text-2xl leading-[1.3] text-[#06503A]">
            {text}
          </blockquote>
        </div>
      )}

      <figcaption className="mt-3.5 font-sans text-[13px] text-[#5b5a52]">
        {caption}
      </figcaption>
    </figure>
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
      className="bg-[#F9F6ED] py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        {/* Heading and controls */}
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-[#06503A]">
              Proof
            </p>
            <h2
              id="reviews-heading"
              className="mt-3 font-serif text-[clamp(2.25rem,4.4vw,3.5rem)] font-medium leading-[1.05] text-[#06503A]"
            >
              What customers send us
            </h2>
            {average && (
              <p className="mt-4 flex items-center gap-2.5 font-sans text-sm text-[#5b5a52]">
                <Stars rating={Math.round(Number(average))} />
                {average} from {count} {count === 1 ? "review" : "reviews"}
              </p>
            )}
          </div>

          <div
            className={`flex shrink-0 gap-2 ${count <= 1 ? "hidden" : ""} ${
              count <= 3 ? "lg:hidden" : ""
            }`}
          >
            <ArrowButton direction="prev" onClick={() => scrollByPage(-1)} />
            <ArrowButton direction="next" onClick={() => scrollByPage(1)} />
          </div>
        </div>

        {/* 3 across on desktop, horizontal swipe on mobile */}
        <div
          ref={scroller}
          tabIndex={0}
          role="region"
          aria-label="Customer reviews"
          className="-mx-5 mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06503A]/40 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0"
          style={{ scrollbarWidth: "none", scrollPaddingInline: "1.25rem" }}
        >
          {reviews.map((review) => (
            <ProofCard key={review.id || review.name} review={review} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Reviews;
