import { useEffect, useRef, useState } from "react";

/*
  VideoJournal
  Drop it into the Guide page between the "three acts" sections and the newsletter.
  React + Tailwind v4. Heading font assumes Cormorant Garamond is already loaded.

  Each video:
  {
    id: "unique-key",
    title: "How to make your fragrance last all day",
    description: "Optional, featured video only",
    platform: "tiktok" | "instagram" | "file",
    videoId: "7301234567890123456",   // TikTok video id, or Instagram reel shortcode
    src: "/videos/lasting.mp4",       // only for platform "file"
    url: "https://www.tiktok.com/@handle/video/...", // opens the original post
    thumbnail: "/videos/lasting.jpg", // 9:16 still, exported once per video
    duration: "0:48",
  }
  The first item is the featured video.
*/

const SOCIALS = {
  tiktok: "https://www.tiktok.com/@YOUR_HANDLE",
  instagram: "https://www.instagram.com/YOUR_HANDLE",
};

const PLATFORM_LABEL = {
  tiktok: "TikTok",
  instagram: "Instagram Reel",
  file: "Video",
};

const DEFAULT_VIDEOS = [
  {
    id: "v1",
    title: "How to make your fragrance last all day",
    description:
      "A quick walkthrough of where to apply, how much to use, and the mistakes that make a scent fade early.",
    platform: "tiktok",
    videoId: "REPLACE_WITH_TIKTOK_ID",
    url: SOCIALS.tiktok,
    thumbnail: "",
    duration: "0:48",
  },
  {
    id: "v2",
    title: "Best scents for date night",
    platform: "instagram",
    videoId: "REPLACE",
    url: SOCIALS.instagram,
    thumbnail: "",
    duration: "0:32",
  },
  {
    id: "v3",
    title: "Fresh scents for the heat",
    platform: "tiktok",
    videoId: "REPLACE",
    url: SOCIALS.tiktok,
    thumbnail: "",
    duration: "0:41",
  },
  {
    id: "v4",
    title: "Oud explained simply",
    platform: "instagram",
    videoId: "REPLACE",
    url: SOCIALS.instagram,
    thumbnail: "",
    duration: "0:55",
  },
];

const FALLBACKS = [
  "from-[#2c6b55] to-[#0b2a21]",
  "from-[#7b4a1a] to-[#2a1707]",
  "from-[#1d5d73] to-[#0a222b]",
  "from-[#5a1a1a] to-[#1f0707]",
];

function PlayIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M7 4l13 8-13 8z" />
    </svg>
  );
}

function Thumb({ video, index, className = "", children }) {
  return (
    <div
      className={`relative aspect-[9/16] w-full overflow-hidden bg-gradient-to-b ${FALLBACKS[index % FALLBACKS.length]} ${className}`}
    >
      {video.thumbnail && (
        <img
          src={video.thumbnail}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
      {children}
    </div>
  );
}

function Player({ video, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [onClose]);

  let media;
  if (video.platform === "file") {
    media = (
      <video
        src={video.src}
        controls
        autoPlay
        playsInline
        className="h-full w-full bg-black"
      />
    );
  } else {
    const src =
      video.platform === "tiktok"
        ? `https://www.tiktok.com/player/v1/${video.videoId}?autoplay=1&description=0`
        : `https://www.instagram.com/reel/${video.videoId}/embed`;
    media = (
      <iframe
        src={src}
        title={video.title}
        allow="autoplay; fullscreen; encrypted-media"
        allowFullScreen
        className="h-full w-full border-0 bg-black"
      />
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
    >
      <div
        className="relative aspect-[9/16] h-[85vh] max-h-[860px] max-w-full"
        onClick={(e) => e.stopPropagation()}
      >
        {media}
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close video"
          className="absolute -top-12 right-0 flex h-11 w-11 items-center justify-center text-[#F9F6ED] hover:text-[#E0B790] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E0B790]"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function VideoJournal({
  videos = DEFAULT_VIDEOS,
  socials = SOCIALS,
}) {
  const [active, setActive] = useState(null);
  if (!videos.length) return null;
  const [featured, ...rest] = videos;

  return (
    <section
      id="videos"
      aria-labelledby="video-journal-title"
      className="bg-[#06503A] text-[#F9F6ED]"
    >
      <div className="mx-auto max-w-[1440px] px-5 py-12 md:px-12 md:py-[72px]">
        <div className="mb-8 flex flex-col gap-4 md:mb-11 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-3 text-[10px] uppercase tracking-[0.22em] text-[#E0B790] md:text-[11px]">
              The video journal
            </p>
            <h2
              id="video-journal-title"
              className="font-['Cormorant_Garamond'] text-[40px] font-medium leading-[1.05] md:text-[52px]"
            >
              Hear it, then wear it.
            </h2>
          </div>
          <p className="max-w-[380px] text-sm leading-7 text-[#e9e4d4]">
            Short, honest conversations about fragrance: what to try, how to
            wear it, and what to skip. New videos every week.
          </p>
        </div>

        <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
          {/* Featured */}
          <div className="w-full lg:w-[340px] lg:shrink-0">
            <button
              type="button"
              onClick={() => setActive(featured)}
              aria-label={`Play video: ${featured.title}`}
              className="group block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E0B790]"
            >
              <Thumb
                video={featured}
                index={0}
                className="max-h-[560px] sm:max-h-none"
              >
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F9F6ED]/90 text-[#06503A] transition-transform group-hover:scale-105">
                    <PlayIcon className="ml-1 h-6 w-6" />
                  </span>
                </span>
              </Thumb>
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-4 flex items-center gap-3">
              <span className="bg-[#E0B790] px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-[#1c1c1c]">
                Featured
              </span>
              <span className="text-xs text-[#e9e4d4]">
                {PLATFORM_LABEL[featured.platform]} · {featured.duration}
              </span>
            </div>
            <h3 className="mb-4 font-['Cormorant_Garamond'] text-[30px] font-medium leading-[1.1] md:text-[40px]">
              {featured.title}
            </h3>
            {featured.description && (
              <p className="mb-7 max-w-[520px] text-sm leading-7 text-[#e9e4d4]">
                {featured.description}
              </p>
            )}
            <div className="mb-12 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setActive(featured)}
                className="inline-flex min-h-12 items-center justify-center gap-2.5 bg-[#E0B790] px-6 text-xs uppercase tracking-[0.16em] text-[#1c1c1c] hover:bg-[#ebc9a6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F9F6ED]"
              >
                <PlayIcon className="h-3.5 w-3.5" />
                Play video
              </button>
              {featured.url && featured.platform !== "file" && (
                <a
                  href={featured.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center border border-[#E0B790] px-6 text-xs uppercase tracking-[0.16em] text-[#E0B790] hover:bg-[#E0B790]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F9F6ED]"
                >
                  Watch on{" "}
                  {featured.platform === "instagram" ? "Instagram" : "TikTok"}
                </a>
              )}
            </div>

            {rest.length > 0 && (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#E0B790]">
                    More from the journal
                  </h3>
                  <span className="text-[11px] text-[#e9e4d4] lg:hidden">
                    Swipe
                  </span>
                </div>
                {/* Mobile: swipe row. Desktop: grid. */}
                <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:-mx-12 md:px-12 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0">
                  {rest.slice(0, 3).map((v, i) => (
                    <li
                      key={v.id}
                      className="w-40 shrink-0 snap-start lg:w-auto lg:max-w-[200px]"
                    >
                      <button
                        type="button"
                        onClick={() => setActive(v)}
                        aria-label={`Play video: ${v.title}`}
                        className="group block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E0B790]"
                      >
                        <Thumb video={v} index={i + 1}>
                          <span className="absolute inset-0 flex items-center justify-center">
                            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F9F6ED]/90 text-[#06503A] transition-transform group-hover:scale-105">
                              <PlayIcon className="ml-0.5 h-4 w-4" />
                            </span>
                          </span>
                          <span className="absolute bottom-2.5 left-2.5 text-[10px] tracking-[0.14em] text-[#F9F6ED]">
                            {v.duration}
                          </span>
                        </Thumb>
                        <span className="mt-3 block font-['Cormorant_Garamond'] text-[19px] leading-tight">
                          {v.title}
                        </span>
                        <span className="mt-1 block text-[11px] text-[#e9e4d4]">
                          {PLATFORM_LABEL[v.platform]}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap justify-end gap-3">
          <a
            href={socials.tiktok}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow Eauphoria on TikTok (opens in a new tab)"
            className="group inline-flex min-h-11 items-center gap-2.5 border border-[#E0B790]/55 bg-[#E0B790]/10 px-4 py-2.5 text-[#E0B790] transition hover:border-[#E0B790] hover:bg-[#E0B790] hover:text-[#06503A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B790]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-4 shrink-0 fill-current"
            >
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .56.04.82.12V9.01a6.27 6.27 0 0 0-.82-.05A6.34 6.34 0 0 0 3.15 15.3a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.18 8.18 0 0 0 4.76 1.52V6.84a4.84 4.84 0 0 1-1-.15Z" />
            </svg>
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">
              TikTok
            </span>
            <span
              aria-hidden="true"
              className="text-sm leading-none transition group-hover:translate-x-0.5"
            >
              →
            </span>
          </a>
          <a
            href={socials.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow Eauphoria on Instagram (opens in a new tab)"
            className="group inline-flex min-h-11 items-center gap-2.5 border border-[#E0B790]/55 bg-[#E0B790]/10 px-4 py-2.5 text-[#E0B790] transition hover:border-[#E0B790] hover:bg-[#E0B790] hover:text-[#06503A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B790]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-4 shrink-0 fill-none stroke-current"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle
                cx="17.5"
                cy="6.5"
                r="0.9"
                fill="currentColor"
                stroke="none"
              />
            </svg>
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">
              Instagram
            </span>
            <span
              aria-hidden="true"
              className="text-sm leading-none transition group-hover:translate-x-0.5"
            >
              →
            </span>
          </a>
        </div>

        <div className="mt-6 border-t border-[#2f7560] pt-6">
          <p className="text-[13px] text-[#e9e4d4]">
            Follow along for new videos every week.
          </p>
        </div>
      </div>

      {active && <Player video={active} onClose={() => setActive(null)} />}
    </section>
  );
}
