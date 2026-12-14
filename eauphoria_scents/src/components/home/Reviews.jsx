import { useRef } from "react";

const reviews = [
  {
    name: "Tanvisha Gupta",
    avatar: "/images/reviews/tanvisha.jpg",
    rating: 5,
    text: "I've tried a lot of fragrances, but this one genuinely stands out. It's subtle, long-lasting, and I keep getting compliments without it ever feeling overpowering.",
    theme: {
      background:
        "linear-gradient(145deg, rgba(224,183,144,0.28), rgba(249,246,237,0.82))",
      accent: "#06503A",
      ink: "#492d25",
    },
  },
  {
    name: "Tanya Banerjee",
    avatar: "/images/reviews/tanya.jpg",
    rating: 5,
    text: "The scent feels incredibly well-balanced; fresh at first, then it settles into something warm and memorable. It's become part of my everyday routine.",
    theme: {
      background:
        "linear-gradient(145deg, rgba(227,237,240,0.72), rgba(249,246,237,0.88))",
      accent: "#527f91",
      ink: "#243d49",
    },
  },
  // Add more reviews here; the row scrolls horizontally.
];

function Stars({ rating, color }) {
  return (
    <div
      role="img"
      aria-label={`${rating} out of 5 stars`}
      className="flex gap-1"
      style={{ color }}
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

function Avatar({ src, name, theme }) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("");

  return src ? (
    <img
      src={src}
      alt=""
      loading="lazy"
      className="h-10 w-10 rounded-full object-cover ring-2 ring-white/70"
    />
  ) : (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-medium"
      style={{
        backgroundColor: `${theme.accent}20`,
        color: theme.ink,
      }}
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
      className="rounded-t-4xl bg-[#F9F6ED] px-6 py-16 sm:px-10 md:py-24 lg:px-16"
      style={{
        backgroundImage:
          "radial-gradient(ellipse at 12% 14%, rgba(224,183,144,0.38) 0%, transparent 42%), radial-gradient(ellipse at 88% 18%, rgba(227,237,240,0.58) 0%, transparent 42%), radial-gradient(ellipse at 48% 100%, rgba(229,238,227,0.62) 0%, transparent 50%), linear-gradient(120deg, #f9f6ed, #e8e3d6)",
      }}
    >
      <div className="mx-auto max-w-[1240px]">
        {/* Heading */}
        <div className="text-center">
          <span className="block font-script text-4xl leading-none text-[#8A6234] sm:text-5xl">
            Our Client Reviews
          </span>
          <h1
            id="reviews-heading"
            className="mt-3 font-heading text-3xl font-medium uppercase tracking-[0.02em] text-[#06503A] sm:text-4xl md:text-5xl"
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
              className="flex min-h-[250px] shrink-0 basis-[86%] snap-start flex-col justify-between overflow-hidden rounded-2xl border border-black/5 p-6 shadow-[0_18px_40px_-28px_rgba(53,47,37,0.45)] sm:basis-[calc(50%-12px)] sm:p-8"
              style={{
                background: r.theme.background,
                color: r.theme.ink,
              }}
            >
              <div>
                <div className="flex items-start justify-between">
                  <Stars rating={r.rating} color={r.theme.accent} />
                  <span
                    aria-hidden="true"
                    className="-mt-3 font-serif text-6xl leading-none opacity-35"
                    style={{ color: r.theme.accent }}
                  >
                    “
                  </span>
                </div>
                <blockquote className="mt-2 max-w-[46ch] font-['Inter',sans-serif] text-sm leading-[1.8] sm:text-[15px]">
                  {r.text}
                </blockquote>
              </div>

              <figcaption className="mt-7 flex items-center gap-3 border-t border-current/15 pt-5 font-['Inter',sans-serif]">
                <Avatar src={r.avatar} name={r.name} theme={r.theme} />
                <span className="text-sm font-medium">{r.name}</span>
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
