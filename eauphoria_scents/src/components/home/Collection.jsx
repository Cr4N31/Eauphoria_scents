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
import { useCart } from "../../context/CartContext";
import { useStore } from "../../context/StoreContext";
import FlowSection from "../../shared/FlowSection";

const SLIDE_MS = 300;
const OFFSET = 120; // how far the card travels, as a % of its own width

const formatPrice = (n) =>
  `₦${n.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Collections({ onAddToCart }) {
  const { addItem } = useCart();
  const { collections } = useStore();
  const [index, setIndex] = useState(0);
  const [fading, setFading] = useState(false);

  const count = collections.length;
  const safeIndex = count ? ((index % count) + count) % count : 0;

  const cardRef = useRef(null);
  const outAnim = useRef(null);
  const busy = useRef(false);
  const pendingIn = useRef(false);
  const dirRef = useRef(1); // 1 = right arrow, -1 = left arrow

  const goTo = useCallback(
    (next, dir) => {
      if (count <= 1) return;
      const target = (next + count) % count;
      if (target === safeIndex || busy.current) return;

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (reduceMotion || !cardRef.current) return setIndex(target);

      busy.current = true;
      dirRef.current = dir;
      pendingIn.current = true;
      setFading(true);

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
    [count, safeIndex],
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
    enter.onfinish = () => (busy.current = false);
  }, [safeIndex]);

  useEffect(() => () => outAnim.current?.cancel(), []);

  if (!count) return null;

  const item = collections[safeIndex];
  const theme = item.theme;

  return (
    <section
      id="collections"
      aria-roledescription="carousel"
      aria-label="Collections"
      className="overflow-hidden py-14 transition-colors duration-700 sm:py-16 md:py-24"
      style={{ backgroundColor: theme.background, color: theme.ink }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") goTo(safeIndex - 1, -1);
        if (e.key === "ArrowRight") goTo(safeIndex + 1, 1);
      }}
    >
      <FlowSection delay={0.4}>
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-10 lg:px-[86px]">
          <header
            className="mb-10 text-center md:mb-14"
            style={{ color: theme.accent }}
          >
            <h2 className="font-script text-6xl font-normal leading-none sm:text-8xl">
              Collections
            </h2>
          </header>

          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="flex items-center justify-center gap-2 sm:gap-6">
              <ArrowButton
                label="Previous collection"
                onClick={() => goTo(safeIndex - 1, -1)}
              >
                <ChevronLeft className="size-5" />
              </ArrowButton>

              <article
                ref={cardRef}
                className="w-full min-w-0 max-w-[340px] rotate-[3deg] bg-white p-3 text-neutral-900 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.35)] sm:p-4"
              >
                <header className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt=""
                    className="size-9 rounded-full object-cover"
                  />
                  <div className="min-w-0 flex-1 leading-tight">
                    <p className="truncate text-xs font-semibold">
                      {item.post.handle}
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      {item.post.date}
                    </p>
                  </div>
                  <MoreHorizontal
                    aria-hidden="true"
                    className="size-5 text-neutral-500"
                  />
                </header>

                <div className="mt-3 overflow-hidden rounded-t-full">
                  <img
                    src={item.image}
                    alt={`${item.name} fragrance bottle`}
                    className="aspect-[4/5] w-full bg-neutral-200 object-cover"
                  />
                </div>

                <div
                  aria-hidden="true"
                  className="mt-3 flex items-center gap-3"
                >
                  <Heart className="size-5 fill-red-600 text-red-600" />
                  <MessageCircle className="size-5" />
                  <Send className="size-5" />
                </div>

                <div className="mt-2 text-xs leading-snug">
                  <p className="font-semibold">{item.post.title}</p>
                  <p className="mt-1">{item.post.caption}</p>
                  <p className="mt-2 text-neutral-500">{item.post.postedOn}</p>
                </div>
              </article>

              <ArrowButton
                label="Next collection"
                onClick={() => goTo(safeIndex + 1, 1)}
              >
                <ChevronRight className="size-5" />
              </ArrowButton>
            </div>

            <div
              aria-live="polite"
              style={{ transitionDuration: `${SLIDE_MS}ms` }}
              className={`text-center transition-opacity motion-reduce:transition-none lg:text-left ${
                fading ? "opacity-0" : "opacity-100"
              }`}
            >
              <h3 className="font-sans font-medium uppercase leading-tight">
                <span
                  className="block break-words font-script text-[clamp(3.5rem,8vw,6.5rem)] font-normal normal-case leading-none"
                  style={{ color: theme.accent }}
                >
                  {item.name}
                </span>
                <span className="mt-2 block text-[clamp(1.5rem,3vw,2.5rem)]">
                  is more than a scent
                </span>
              </h3>

              <div className="mx-auto mt-5 max-w-[500px] space-y-3 text-[15px] leading-7 lg:mx-0">
                {item.description.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
                <button
                  type="button"
                  onClick={() => {
                    addItem({ ...item, description: item.description[0] });
                    onAddToCart?.(item);
                  }}
                  className="min-h-11 border border-current px-6 text-sm transition-colors hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-4"
                >
                  Add to cart
                </button>
                <span className="text-base font-semibold">
                  {formatPrice(item.price)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex justify-center">
            {collections.map((c, i) => (
              <button
                key={c.id}
                type="button"
                aria-label={`Show ${c.name}`}
                aria-current={i === safeIndex}
                onClick={() => goTo(i, i > safeIndex ? 1 : -1)}
                className="grid size-6 place-items-center"
              >
                <span
                  className={`size-2 rounded-full bg-current ${i === safeIndex ? "" : "opacity-30"}`}
                />
              </button>
            ))}
          </div>
        </div>
      </FlowSection>
    </section>
  );
}

function ArrowButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-10 shrink-0 place-items-center rounded-full border border-current transition-colors hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {children}
    </button>
  );
}

export default Collections;
