import { Link } from "react-router";
import { useStore } from "../../context/StoreContext";
import FlowSection from "../../shared/FlowSection";

// Home page teaser for /guide. It reads guideVideos from the same useStore()
// the Guide page uses, so both pages show the same Firestore videos and
// nothing changes on the backend.
//
//   <ScentTalk />
//
// Like the Guide page, it renders nothing until the videos have loaded and
// never shows demo clips. Optional: a video with `featured: true` is shown
// first; otherwise the first three are used, so no new field is needed.

const REEL_COUNT = 3;

function PlayBadge() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      aria-hidden="true"
      className="absolute left-1/2 top-1/2 -ml-[22px] -mt-[22px] transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none"
    >
      <circle cx="22" cy="22" r="22" fill="#F9F6ED" />
      <path d="M18 14l13 8-13 8z" fill="#06503A" />
    </svg>
  );
}

function Reel({ video, offset }) {
  return (
    <Link
      to={`/guide?video=${encodeURIComponent(video.id)}`}
      aria-label={`Watch: ${video.title}`}
      className={`group relative block aspect-[9/16] shrink-0 basis-[56%] snap-start overflow-hidden rounded-[18px] bg-[#0d6a4e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E0B790] sm:basis-auto ${
        offset ? "sm:mt-8" : ""
      }`}
    >
      {video.thumbnail && (
        <img
          src={video.thumbnail}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      <PlayBadge />

      <span className="absolute inset-x-3.5 bottom-3.5 text-[#F9F6ED]">
        <span className="line-clamp-2 block font-serif text-lg leading-tight">
          {video.title}
        </span>
        {video.duration && (
          <span className="mt-1 block font-sans text-xs text-[#F9F6ED]/70">
            {video.duration}
          </span>
        )}
      </span>
    </Link>
  );
}

function ScentTalk() {
  const { guideVideos: videos, guideVideosReady } = useStore();

  if (!guideVideosReady || !videos?.length) return null;

  // Videos flagged `featured` come first, then the rest in their original order.
  const picks = [
    ...videos.filter((v) => v.featured),
    ...videos.filter((v) => !v.featured),
  ].slice(0, REEL_COUNT);

  return (
    <section
      aria-labelledby="scent-talk-title"
      className="bg-[#06503A] py-16 md:py-24"
    >
      <FlowSection delay={0.04}>
        <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-[#E0B790]">
              Scent talk
            </p>
            <h2
              id="scent-talk-title"
              className="mt-3 font-serif text-[clamp(2.25rem,4.4vw,3.5rem)] font-medium leading-[1.05] text-[#F9F6ED]"
            >
              Straight talk on what is worth wearing.
            </h2>
            <p className="mb-8 mt-5 max-w-[440px] font-sans text-base leading-relaxed text-[#cfe0d8]">
              Short videos on how to choose, layer and make a fragrance last,
              from the person who picks every bottle.
            </p>
            <Link
              to="/guide"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#E0B790] px-7 font-sans text-sm text-[#1d1a16] transition-colors hover:bg-[#d4a77c] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#E0B790]"
            >
              Watch the guide →
            </Link>
          </div>

          {/* Swipe on mobile, three staggered reels from sm up */}
          <div
            className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0"
            style={{ scrollbarWidth: "none", scrollPaddingInline: "1.25rem" }}
          >
            {picks.map((video, i) => (
              <Reel key={video.id} video={video} offset={i === 1} />
            ))}
          </div>
        </div>
      </FlowSection>
    </section>
  );
}

export default ScentTalk;
