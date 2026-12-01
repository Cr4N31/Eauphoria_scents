import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Send,
} from "lucide-react";
import { useScrollReveal } from "../../hooks/useScrollReveal";
import { collections } from "../../data/collection";
import { useCart } from "../../context/CartContext";

const SLIDE_MS = 300;
const OFFSET = 120; // how far the card travels, as a % of its own width

const formatPrice = (n) =>
  `₦${n.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function Collections({ onAddToCart }) {
  const { addItem } = useCart();
  const [index, setIndex] = useState(0);
  const [fading, setFading] = useState(false);

  const cardRef = useRef(null);
  const outAnim = useRef(null);
  const busy = useRef(false);
  const pendingIn = useRef(false);
  const dirRef = useRef(1); // 1 = right arrow, -1 = left arrow
  const sectionRef = useRef(null);
  useScrollReveal(sectionRef);

  // dir = 1: current card exits to the right, the new one enters from the left
  // dir = -1: current card exits to the left, the new one enters from the right
  const goTo = useCallback(
    (next, dir) => {
      const target = (next + collections.length) % collections.length;
      if (target === index || busy.current) return;
      busy.current = true;
      dirRef.current = dir;

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reduceMotion || !cardRef.current) {
        setIndex(target);
        busy.current = false;
        return;
      }

      setFading(true);
      pendingIn.current = true;

      const out = cardRef.current.animate(
        [
          { translate: "0 0", opacity: 1 },
          { translate: `${dir * OFFSET}% 0`, opacity: 0 },
        ],
        { duration: SLIDE_MS, easing: "ease-in", fill: "forwards" },
      );
      outAnim.current = out;
      out.onfinish = () => setIndex(target);
    },
    [index],
  );

  // Runs after the new collection renders, before the browser paints it
  useLayoutEffect(() => {
    if (!pendingIn.current || !cardRef.current) return;
    pendingIn.current = false;

    outAnim.current?.cancel();
    outAnim.current = null;
    setFading(false);

    const enter = cardRef.current.animate(
      [
        { translate: `${-dirRef.current * OFFSET}% 0`, opacity: 0 },
        { translate: "0 0", opacity: 1 },
      ],
      { duration: SLIDE_MS, easing: "ease-out" },
    );
    enter.onfinish = () => {
      busy.current = false;
    };
  }, [index]);

  useEffect(() => () => outAnim.current?.cancel(), []);

  const item = collections[index];
  const theme = item.theme;

  return (
    <section
      ref={sectionRef}
      id="collections"
      data-scroll-reveal
      aria-roledescription="carousel"
      aria-label="Collections"
      className="scroll-reveal relative top-0 isolate flex min-h-[100svh] rounded-t-[50px] -mt-6 items-center pt-12 overflow-hidden py-5 transition-colors duration-700 sm:py-14"
      style={{ backgroundColor: theme.background, color: theme.ink }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") goTo(index - 1, -1);
        if (e.key === "ArrowRight") goTo(index + 1, 1);
      }}
    >
      {/* soft warm glow behind the content */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 size-[32rem] rounded-full opacity-20 blur-3xl transition-colors duration-700"
        style={{ backgroundColor: theme.accent }}
      />

      <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6">
        <header
          data-scroll-reveal
          style={{ "--reveal-delay": "0ms" }}
          className="relative mx-auto mb-5 max-w-6xl text-center scroll-reveal sm:mb-14"
        >
          <span
            className="font-script text-5xl font-[600] leading-tight sm:text-7xl"
            style={{ color: theme.accent }}
          >
            Collections
          </span>
          <svg
            viewBox="0 0 240 16"
            aria-hidden="true"
            className="mx-auto mt-1 h-4 w-48"
            style={{ color: theme.accent }}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          >
            <path d="M4 8 H98 C108 8 110 2 120 2 C130 2 132 8 142 8 H236" />
            <circle
              cx="120"
              cy="13"
              r="1.2"
              fill="currentColor"
              stroke="none"
            />
          </svg>
        </header>

        <div className="relative mx-auto grid w-full items-center gap-5 sm:gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Post card with arrows */}
          <div className="flex items-center justify-center gap-2 sm:gap-6">
            <ArrowButton
              label="Previous collection"
              onClick={() => goTo(index - 1, -1)}
            >
              <ChevronLeft className="size-5" />
            </ArrowButton>

            <article
              ref={cardRef}
              data-scroll-reveal
              style={{ "--reveal-delay": "90ms" }}
              className="scroll-reveal w-full max-w-[min(68vw,18rem)] rotate-[3deg] rounded-[1.35rem] bg-white p-3 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.25)] sm:max-w-sm sm:rotate-[8deg] sm:rounded-[2rem] sm:p-4"
            >
              <header className="flex items-center gap-3">
                <img
                  src={item.image}
                  alt=""
                  className="size-9 rounded-full object-cover ring-2 ring-bg/30 ring-offset-2"
                />
                <div className="flex-1 leading-tight">
                  <p className="font-sans text-[11px] font-bold uppercase tracking-wide text-neutral-900">
                    {item.post.handle}
                  </p>
                  <p className="font-sans text-[10px] text-neutral-400">
                    {item.post.date}
                  </p>
                </div>
                <MoreHorizontal className="size-5 text-neutral-500" />
              </header>

              <img
                src={item.image}
                alt={`${item.name} fragrance bottle`}
                className="mt-3 aspect-[5/4] w-full rounded-xl bg-neutral-200 object-cover sm:mt-4 sm:aspect-[4/5] sm:rounded-2xl"
              />

              <div className="mt-3 flex items-center gap-3 text-neutral-900">
                <Heart className="size-5 fill-red-600 text-red-600" />
                <MessageCircle className="size-5" />
                <Send className="size-5" />
                <div className="mx-auto flex items-center gap-1 pr-8">
                  {collections.map((c, i) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-label={`Show ${c.name}`}
                      aria-current={i === index}
                      onClick={() => goTo(i, i > index ? 1 : -1)}
                      className={`rounded-full transition-all ${
                        i === index
                          ? "size-1.5 bg-neutral-900"
                          : "size-1 bg-neutral-300 hover:bg-neutral-400"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-2 font-sans text-[11px] leading-snug text-neutral-800">
                <p className="font-bold">{item.post.title}</p>
                <p className="mt-0.5 font-serif">{item.post.caption}</p>
                <p className="mt-2 font-serif text-neutral-400">
                  {item.post.postedOn}
                </p>
              </div>
            </article>

            <ArrowButton
              label="Next collection"
              onClick={() => goTo(index + 1, 1)}
            >
              <ChevronRight className="size-5" />
            </ArrowButton>
          </div>

          {/* Details */}
          <div
            key={item.id}
            data-scroll-reveal
            aria-live="polite"
            style={{
              "--reveal-delay": "180ms",
              transitionDuration: `${SLIDE_MS}ms`,
            }}
            className={`scroll-reveal mx-auto w-full max-w-2xl transition-opacity ease-out motion-reduce:transition-none ${
              fading ? "opacity-0" : "opacity-100"
            }`}
          >
            <p className="font-serif text-sm opacity-70 sm:text-lg">
              Perfume name
            </p>
            <h2 className="mt-1 font-serif text-4xl font-bold leading-none sm:mt-3 sm:text-6xl md:text-[clamp(3rem,8vw,6rem)]">
              {item.name.toUpperCase()}
            </h2>

            <div className="mt-3 max-w-md space-y-2 font-serif text-sm leading-relaxed text-neutral-800 sm:mt-8 sm:space-y-4 sm:text-[15px]">
              {item.description.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-8 sm:gap-3">
              <button
                type="button"
                onClick={() => { addItem({ ...item, description: item.description[0] }); onAddToCart?.(item); }}
                className="rounded-full bg-bg px-7 py-2.5 font-sans text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bg"
              >
                Add to cart
              </button>
              <span className="rounded-full border border-neutral-300 bg-neutral-200/70 px-6 py-2.5 font-sans text-sm text-neutral-600">
                {formatPrice(item.price)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ArrowButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-9 shrink-0 place-items-center rounded-full bg-neutral-200 text-neutral-500 transition hover:bg-bg hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bg"
    >
      {children}
    </button>
  );
}

export default Collections;
