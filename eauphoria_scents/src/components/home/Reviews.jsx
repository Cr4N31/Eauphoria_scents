import { useRef } from "react";

const reviews = [
  {
    name: "Tanvisha Gupta",
    avatar: "/images/reviews/tanvisha.jpg",
    rating: 5,
    text: "I've tried a lot of fragrances, but this one genuinely stands out. It's subtle, long-lasting, and I keep getting compliments without it ever feeling overpowering.",
  },
  {
    name: "Tanya Banerjee",
    avatar: "/images/reviews/tanya.jpg",
    rating: 5,
    text: "The scent feels incredibly well-balanced; fresh at first, then it settles into something warm and memorable. It's become part of my everyday routine.",
  },
  // Add more reviews here; the row scrolls horizontally.
];

function Stars({ rating }) {
  return (
    <div
      role="img"
      aria-label={`${rating} out of 5 stars`}
      className="flex gap-1 text-[#F4A26B]"
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          aria-hidden="true"
          viewBox="0 0 20 20"
          className={`h-3.5 w-3.5 fill-current ${i < rating ? "" : "opacity-25"}`}
        >
          <path d="M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L1.4 7.8l6-.8L10 1.5z" />
        </svg>
      ))}
    </div>
  );
}

function Avatar({ src, name }) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("");

  return src ? (
    <img
      src={src}
      alt=""
      loading="lazy"
      className="h-9 w-9 rounded-full object-cover"
    />
  ) : (
    <span
      aria-hidden="true"
      className="flex h-9 w-9 items-center justify-center rounded-full bg-[#06503A]/10 text-xs text-[#06503A]"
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
      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#06503A]/25 text-[#06503A] transition-colors hover:bg-[#06503A] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06503A]"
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

  return (
    <section
      aria-labelledby="reviews-heading"
      className="bg-forest rounded-t-4xl px-6 py-16 sm:px-10 md:py-24 lg:px-16"
    >
      <div className="mx-auto max-w-[1240px]">
        {/* Heading */}
        <div className="text-center">
          <span className="block font-script text-4xl leading-none text-[#E0B790] sm:text-5xl">
            Our Client Reviews
          </span>
          <h1
            id="reviews-heading"
            className="mt-3 font-heading text-3xl font-medium uppercase tracking-[0.02em] text-cream sm:text-4xl md:text-5xl"
          >
            What Clients Say About Us
          </h1>
        </div>

        {/* Horizontal scroller */}
        <div
          ref={scroller}
          tabIndex={0}
          role="region"
          aria-label="Client reviews"
          className="reviews-scroller -mx-6 mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-6 pb-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06503A]/40 sm:-mx-10 sm:px-10 lg:mx-0 lg:px-0"
          style={{ scrollbarWidth: "none", scrollPaddingInline: "1.5rem" }}
        >
          {reviews.map((r) => (
            <figure
              key={r.name}
              className="flex min-h-[210px] rounded-xl shrink-0 basis-[86%] snap-start flex-col justify-between bg-[#F9F5EB] p-6 sm:basis-[calc(50%-12px)] sm:p-8"
            >
              <div>
                <Stars rating={r.rating} />
                <blockquote className="mt-5 max-w-[46ch] font-['Inter',sans-serif] text-[13px] leading-[1.9] text-[#555]">
                  {r.text}
                </blockquote>
              </div>

              <figcaption className="mt-8 flex items-center gap-3 font-['Inter',sans-serif] text-[15px] text-[#06503A]">
                <Avatar src={r.avatar} name={r.name} />
                {r.name}
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Controls */}
        <div className="mt-8 flex justify-center gap-3">
          <ArrowButton direction="prev" onClick={() => scrollByPage(-1)} />
          <ArrowButton direction="next" onClick={() => scrollByPage(1)} />
        </div>
      </div>
    </section>
  );
}

export default Reviews;
