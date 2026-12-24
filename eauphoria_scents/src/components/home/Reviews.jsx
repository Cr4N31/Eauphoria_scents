import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "../../context/StoreContext";
import FlowSection from "../../shared/FlowSection";

function Reviews() {
  const { reviews } = useStore();
  const [index, setIndex] = useState(0);
  const count = reviews.length;
  if (!count) return null;

  const review = reviews[index % count];
  const step = (d) => setIndex((i) => ((i % count) + d + count) % count);
  const caption = [review.name, review.city, review.product]
    .filter(Boolean)
    .join(", ");

  return (
    <section
      aria-label="Customer reviews"
      className="bg-mist py-14 text-center text-forest"
    >
      <FlowSection delay={0.4}>
        <div className="wrap flex items-center justify-between gap-3">
          {count > 1 && (
            <button
              type="button"
              aria-label="Previous review"
              onClick={() => step(-1)}
              className="grid size-11 shrink-0 place-items-center"
            >
              <ChevronLeft className="size-5" />
            </button>
          )}
          <figure aria-live="polite" className="mx-auto max-w-[720px]">
            <blockquote className="text-xl sm:text-2xl">
              “{review.text}”
            </blockquote>
            <figcaption className="mt-2 text-sm">
              {caption}
              {review.rating ? ` (${review.rating} out of 5)` : ""}
            </figcaption>
            {review.screenshot && (
              <a
                href={review.screenshot}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-xs underline"
              >
                See their message
              </a>
            )}
          </figure>
          {count > 1 && (
            <button
              type="button"
              aria-label="Next review"
              onClick={() => step(1)}
              className="grid size-11 shrink-0 place-items-center"
            >
              <ChevronRight className="size-5" />
            </button>
          )}
        </div>
      </FlowSection>
    </section>
  );
}

export default Reviews;
