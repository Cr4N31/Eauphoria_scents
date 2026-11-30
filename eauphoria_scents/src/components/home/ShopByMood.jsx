import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { useScrollReveal } from "../../hooks/useScrollReveal";

const moods = [
  {
    name: "Romantic",
    mood: "Soft florals and warm skin",
    description: "For slow evenings and moments worth keeping close.",
    palette: "bg-[#f3e4e1] text-[#633c43]",
    accent: "#b9777b",
    shape: "sm:rounded-t-[8rem]",
  },
  {
    name: "Fresh",
    mood: "Citrus, green leaves, open air",
    description: "A clear, bright start to wherever the day takes you.",
    palette: "bg-[#e7efe5] text-[#354d38]",
    accent: "#6e966c",
    shape: "rounded-[1.5rem] sm:rounded-[2rem]",
  },
  {
    name: "Bold",
    mood: "Deep woods and amber",
    description: "For a lasting impression and a little extra presence.",
    palette: "bg-[#e9e3da] text-[#493a2e]",
    accent: "#96734e",
    shape: "rounded-[1.5rem] sm:rounded-[2rem]",
  },
  {
    name: "Calm",
    mood: "Soft musk and quiet warmth",
    description: "A gentle kind of comfort to bring into your routine.",
    palette: "bg-[#e5ebed] text-[#34494f]",
    accent: "#6b8c91",
    shape: "sm:rounded-b-[8rem]",
  },
];

function ShopByMood() {
  const sectionRef = useRef(null);
  useScrollReveal(sectionRef);

  return (
    <section
      ref={sectionRef}
      data-scroll-reveal
      aria-labelledby="shop-by-mood-title"
      className="scroll-reveal relative isolate overflow-hidden bg-[#f7f7f1] rounded-t-[50px] -mt-2 md:-mt-8 px-5 py-20 sm:px-8 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 -z-10 size-[30rem] rounded-full bg-[#71956b]/15 blur-3xl"
      />
      <div className="mx-auto max-w-6xl">
        <div
          data-scroll-reveal
          style={{ "--reveal-delay": "0ms" }}
          className="mx-auto mb-10 max-w-xl text-center scroll-reveal sm:mb-14"
        >
          <span
            id="shop-by-mood-title"
            className="mt-3 font-script font-[600] text-4xl text-[#26382b] sm:text-5xl"
          >
            Shop by mood
          </span>
          <p className="mx-auto mt-4 max-w-md font-sans text-sm leading-relaxed text-neutral-600 sm:text-base">
            Some scents feel like a memory. Start with the mood you want to
            carry with you.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {moods.map((mood, index) => (
            <Link
              key={mood.name}
              to={`/shop?mood=${mood.name.toLowerCase()}`}
              aria-label={`Shop ${mood.name}: ${mood.mood}`}
              data-scroll-reveal
              style={{ "--reveal-delay": `${(index + 1) * 90}ms` }}
              className={`scroll-reveal group relative flex min-h-56 flex-col justify-between overflow-hidden rounded-[1.5rem] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#64834f] sm:min-h-80 sm:p-7 ${mood.palette} ${mood.shape} ${index === 1 || index === 2 ? "lg:mt-10" : ""}`}
            >
              <span
                aria-hidden="true"
                className="absolute -right-8 -top-8 size-36 rounded-full opacity-20 blur-2xl transition-opacity duration-300 group-hover:opacity-40 sm:size-48"
                style={{ backgroundColor: mood.accent }}
              />
              <span
                className={`relative max-w-full font-sans text-[9px] leading-relaxed uppercase tracking-[0.14em] opacity-70 sm:text-xs sm:tracking-[0.2em] ${mood.name === "Romantic" ? "sm:mt-16 lg:mt-20" : ""}`}
              >
                {mood.mood}
              </span>
              <span className="relative mt-7 sm:mt-10">
                <span className="block font-serif text-2xl sm:text-4xl">
                  {mood.name}
                </span>
                <span className="mt-1.5 block max-w-56 font-sans text-[11px] leading-relaxed opacity-75 sm:mt-2 sm:text-sm">
                  {mood.description}
                </span>
                <span
                  aria-hidden="true"
                  className="mt-3 grid size-8 place-items-center rounded-full border transition duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 sm:mt-5 sm:size-9"
                  style={{ borderColor: mood.accent }}
                >
                  <ArrowUpRight className="size-4" />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ShopByMood;
