import { useState } from "react";

/*
  VideoJournal (minimal restyle)
  Same props as before, so Guide.jsx needs no changes:
    <VideoJournal videos={guideVideos} />

  Video shape:
  {
    id, title, description,
    platform: "tiktok" | "instagram" | "file",
    videoId,   // TikTok id or Instagram shortcode
    src,       // platform "file" only
    url,       // link to the original post
    thumbnail, // 9:16 still
    duration,  // "0:48"
  }
  The first item is selected on load. Videos play inline on the stage.
*/

const SOCIALS = {
  tiktok: "https://www.tiktok.com/@eauphoriascents",
  instagram: "https://www.instagram.com/eauphoria_scents/",
};

const PLATFORM_LABEL = {
  tiktok: "TikTok",
  instagram: "Instagram Reel",
  file: "Video",
};

const FALLBACKS = [
  "from-[#3d7a65] to-[#12372c]",
  "from-[#8a6a45] to-[#2e2214]",
  "from-[#3b7384] to-[#12303a]",
  "from-[#7a4a4a] to-[#2a1616]",
];

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B790]";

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

function CloseIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4 shrink-0 fill-current"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .56.04.82.12V9.01a6.27 6.27 0 0 0-.82-.05A6.34 6.34 0 0 0 3.15 15.3a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.18 8.18 0 0 0 4.76 1.52V6.84a4.84 4.84 0 0 1-1-.15Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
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
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function canEmbed(video) {
  return video.platform === "file"
    ? Boolean(video.src)
    : Boolean(video.videoId);
}

function Poster({ video, index }) {
  return (
    <>
      <div
        className={`absolute inset-0 bg-gradient-to-b ${FALLBACKS[index % FALLBACKS.length]}`}
      />
      {video.thumbnail && (
        <img
          src={video.thumbnail}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </>
  );
}

function Media({ video }) {
  if (video.platform === "file") {
    return (
      <video
        key={video.id}
        src={video.src}
        poster={video.thumbnail || undefined}
        controls
        autoPlay
        playsInline
        className="absolute inset-0 h-full w-full bg-black object-cover"
      />
    );
  }

  const src =
    video.platform === "tiktok"
      ? `https://www.tiktok.com/player/v1/${video.videoId}?autoplay=1&description=0`
      : `https://www.instagram.com/reel/${video.videoId}/embed`;

  return (
    <iframe
      key={video.id}
      src={src}
      title={video.title}
      allow="autoplay; fullscreen; encrypted-media"
      allowFullScreen
      className="absolute inset-0 h-full w-full border-0 bg-black"
    />
  );
}

function Meta({ video }) {
  return (
    <>
      {PLATFORM_LABEL[video.platform] || "Video"}
      {video.duration ? (
        <>
          <span className="ml-2 text-[#F9F6ED]/40">/</span>
          <span className="ml-2">{video.duration}</span>
        </>
      ) : null}
    </>
  );
}

export default function VideoJournal({ videos = [], socials = SOCIALS }) {
  const [activeId, setActiveId] = useState(null);
  const [playing, setPlaying] = useState(false);

  if (!videos.length) return null;

  // Falls back to the first video if the selected one is removed live.
  const index = Math.max(
    0,
    videos.findIndex((v) => v.id === activeId),
  );
  const current = videos[index];
  const embeddable = canEmbed(current);
  const platformName =
    current.platform === "instagram" ? "Instagram" : "TikTok";

  const select = (id) => {
    setActiveId(id);
    setPlaying(false);
  };

  return (
    <section
      id="videos"
      aria-labelledby="video-journal-title"
      className="px-3 py-3 sm:px-6 sm:py-6"
    >
      <div className="mx-auto max-w-[1280px] rounded-[28px] bg-[#06503A] px-5 py-10 text-[#F9F6ED] sm:rounded-[36px] md:px-14 md:py-16">
        <div className="mb-10 flex flex-col gap-4 md:mb-14 md:flex-row md:items-end md:justify-between">
          <h2
            id="video-journal-title"
            className="font-['Cormorant_Garamond'] text-[38px] font-normal leading-[1.05] md:text-[52px]"
          >
            Hear it, then wear it.
          </h2>
          <p className="max-w-[360px] text-sm leading-6 text-[#F9F6ED]/65">
            Short, honest conversations about fragrance: what to try, how to
            wear it, and what to skip.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-16">
          {/* Stage */}
          <div className="mx-auto w-full max-w-[300px] sm:max-w-[340px] lg:mx-0">
            <div className="relative aspect-[9/16] overflow-hidden rounded-[28px] bg-black ring-1 ring-[#F9F6ED]/10">
              {playing && embeddable ? (
                <Media video={current} />
              ) : (
                <button
                  type="button"
                  onClick={() => embeddable && setPlaying(true)}
                  disabled={!embeddable}
                  aria-label={`Play video: ${current.title}`}
                  className={`group absolute inset-0 block h-full w-full ${FOCUS}`}
                >
                  <Poster video={current} index={index} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F9F6ED]/90 text-[#06503A] backdrop-blur transition-transform motion-safe:group-hover:scale-105">
                      <PlayIcon className="ml-0.5 h-5 w-5" />
                    </span>
                  </span>
                  {current.duration && (
                    <span className="absolute bottom-4 left-4 rounded-full bg-black/35 px-2.5 py-1 text-[11px] text-[#F9F6ED] backdrop-blur">
                      {current.duration}
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Details and list */}
          <div className="min-w-0">
            <p className="text-xs text-[#F9F6ED]/60">
              <Meta video={current} />
            </p>
            <h3 className="mt-3 max-w-[520px] font-['Cormorant_Garamond'] text-[30px] font-normal leading-[1.1] md:text-[40px]">
              {current.title}
            </h3>
            {current.description && (
              <p className="mt-4 max-w-[480px] text-sm leading-6 text-[#F9F6ED]/70">
                {current.description}
              </p>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              {embeddable && (
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className={`inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#F9F6ED] px-6 text-sm text-[#06503A] transition-colors hover:bg-white ${FOCUS}`}
                >
                  {playing ? (
                    <>
                      <CloseIcon className="h-3.5 w-3.5" />
                      Close
                    </>
                  ) : (
                    <>
                      <PlayIcon className="h-3 w-3" />
                      Play
                    </>
                  )}
                </button>
              )}
              {current.url && current.platform !== "file" && (
                <a
                  href={current.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex h-11 items-center justify-center rounded-full border border-[#F9F6ED]/25 px-6 text-sm text-[#F9F6ED] transition-colors hover:bg-[#F9F6ED]/10 ${FOCUS}`}
                >
                  Watch on {platformName}
                </a>
              )}
            </div>

            {videos.length > 1 && (
              <div className="mt-10">
                <p className="mb-2 px-2.5 text-xs text-[#F9F6ED]/50">
                  All videos ({videos.length})
                </p>
                <ul className="-mx-1 max-h-[400px] space-y-0.5 overflow-y-auto px-1 [scrollbar-color:#2f7560_transparent] [scrollbar-width:thin]">
                  {videos.map((v, i) => {
                    const selected = i === index;
                    return (
                      <li key={v.id}>
                        <button
                          type="button"
                          onClick={() => select(v.id)}
                          aria-current={selected ? "true" : undefined}
                          aria-label={`Select video: ${v.title}`}
                          className={`flex w-full items-center gap-4 rounded-2xl p-2.5 text-left transition-colors hover:bg-[#F9F6ED]/[0.06] ${
                            selected ? "bg-[#F9F6ED]/10" : ""
                          } ${FOCUS}`}
                        >
                          <span className="relative aspect-[9/16] w-11 shrink-0 overflow-hidden rounded-lg bg-black sm:w-12">
                            <Poster video={v} index={i} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-['Cormorant_Garamond'] text-[19px] leading-snug">
                              {v.title}
                            </span>
                            <span className="mt-0.5 block text-xs text-[#F9F6ED]/60">
                              <Meta video={v} />
                            </span>
                          </span>
                          {selected && (
                            <span className="mr-2 flex shrink-0 items-center gap-2 text-xs text-[#E0B790]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#E0B790]" />
                              {playing ? "Playing" : "Now"}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#F9F6ED]/60">New videos every week.</p>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={socials.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Eauphoria on TikTok (opens in a new tab)"
              className={`inline-flex h-10 items-center gap-2 rounded-full border border-[#F9F6ED]/25 px-5 text-sm transition-colors hover:bg-[#F9F6ED]/10 ${FOCUS}`}
            >
              <TikTokIcon />
              TikTok
            </a>
            <a
              href={socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Eauphoria on Instagram (opens in a new tab)"
              className={`inline-flex h-10 items-center gap-2 rounded-full border border-[#F9F6ED]/25 px-5 text-sm transition-colors hover:bg-[#F9F6ED]/10 ${FOCUS}`}
            >
              <InstagramIcon />
              Instagram
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
