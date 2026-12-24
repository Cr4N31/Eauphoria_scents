import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { Link } from "react-router";
import { useStore } from "../../context/StoreContext";
import FlowSection from "../../shared/FlowSection";

// Folder colour and tab position for each card (mobile only)
const folders = [
  { bg: "bg-[#EBDDC2]", tab: "ml-0", corners: "rounded-tr-2xl" },
  { bg: "bg-[#E4DCEA]", tab: "ml-[33%]", corners: "rounded-t-2xl" },
  { bg: "bg-[#EBCFC0]", tab: "ml-[66%]", corners: "rounded-tl-2xl" },
];

// Renders nothing until the Firestore videos load. `featured: true` videos go first.
function ScentTalk() {
  const { guideVideos: videos, guideVideosReady } = useStore();
  const [front, setFront] = useState(0);
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const start = useRef(null);
  const offset = useRef(0);
  const swiped = useRef(false);

  if (!guideVideosReady || !videos?.length) return null;

  const picks = [
    ...videos.filter((v) => v.featured),
    ...videos.filter((v) => !v.featured),
  ].slice(0, 3);
  const count = picks.length;

  const onPointerDown = (e) => {
    swiped.current = false;
    offset.current = 0;
    const desktop = window.matchMedia("(min-width: 640px)").matches;
    if (desktop || leaving || count < 2) return;
    start.current = e.clientX;
  };

  const onPointerMove = (e) => {
    if (start.current === null) return;
    const move = e.clientX - start.current;
    // Wait for a real drag so that taps still open the video
    if (!swiped.current && Math.abs(move) < 8) return;
    if (!swiped.current) {
      swiped.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
    }
    offset.current = move;
    setDx(move);
  };

  const endDrag = (cancelled) => {
    if (start.current === null) return;
    start.current = null;
    setDragging(false);

    const move = offset.current;
    if (cancelled || Math.abs(move) < 60) {
      setDx(0);
      return;
    }

    // Slide out, then drop to the back of the stack
    setLeaving(true);
    setDx(Math.sign(move) * window.innerWidth * 0.85);
    setTimeout(() => {
      setFront((f) => (f + 1) % count);
      setDx(0);
      setLeaving(false);
    }, 250);
  };

  return (
    <section
      aria-labelledby="scent-talk-title"
      className="overflow-x-clip bg-white py-16 text-forest md:py-24"
    >
      <FlowSection delay={0.4}>
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2
                id="scent-talk-title"
                className="display text-[clamp(2rem,3.6vw,2.9rem)]"
              >
                Scent talk
              </h2>
              <p className="mt-1 text-sm">
                How to choose, layer and make a fragrance last.
              </p>
            </div>
            <Link
              to="/guide"
              className="text-sm underline-offset-4 hover:underline"
            >
              All videos
            </Link>
          </div>

          {/* Swipeable folder stack on phones, 3-column grid from sm up */}
          <ul className="mt-10 grid grid-cols-1 sm:mt-8 sm:grid-cols-3 sm:gap-5">
            {picks.map((video, i) => {
              const position = (i - front + count) % count; // 0 = front
              const isFront = position === 0;
              const transform = isFront
                ? `translateX(${dx}px) rotate(${dx / 25}deg)`
                : `translateY(${position * -10}px) scale(${1 - position * 0.05})`;

              return (
                <li
                  key={video.id}
                  style={{ "--t": transform, "--z": count - position }}
                  onPointerDown={isFront ? onPointerDown : undefined}
                  onPointerMove={isFront ? onPointerMove : undefined}
                  onPointerUp={isFront ? () => endDrag(false) : undefined}
                  onPointerCancel={isFront ? () => endDrag(true) : undefined}
                  onClickCapture={(e) => {
                    if (swiped.current) e.preventDefault();
                  }}
                  onFocus={() => setFront(i)}
                  className={`relative z-[var(--z)] col-start-1 row-start-1 origin-top touch-pan-y select-none [transform:var(--t)] sm:z-auto sm:col-start-auto sm:row-start-auto sm:pointer-events-auto sm:[transform:none] motion-reduce:transition-none ${
                    isFront ? "" : "pointer-events-none"
                  } ${dragging && isFront ? "" : "transition-transform duration-300 ease-out"}`}
                >
                  {/* Folder tab */}
                  <span
                    aria-hidden="true"
                    className={`flex h-8 w-[34%] items-center justify-center rounded-t-xl text-xs font-medium sm:hidden ${folders[i].bg} ${folders[i].tab}`}
                  >
                    0{i + 1}
                  </span>
                  <Link
                    to={`/guide?video=${encodeURIComponent(video.id)}`}
                    aria-label={`Watch: ${video.title}`}
                    draggable={false}
                    className={`group block rounded-b-2xl p-3 shadow-[0_6px_18px_rgba(0,0,0,0.1)] focus-visible:outline-2 focus-visible:outline-offset-4 sm:rounded-none sm:bg-transparent sm:p-0 sm:shadow-none ${folders[i].bg} ${folders[i].corners}`}
                  >
                    <div className="relative aspect-[11/7] overflow-hidden rounded-lg bg-deep sm:rounded-none">
                      {video.thumbnail && (
                        <img
                          src={video.thumbnail}
                          alt=""
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className="size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                        />
                      )}
                      <span className="absolute inset-0 m-auto grid size-12 place-items-center rounded-full bg-cream text-deep">
                        <Play
                          aria-hidden="true"
                          className="size-5 fill-current"
                        />
                      </span>
                    </div>
                    <span className="mt-3 line-clamp-2 block min-h-12 text-base sm:min-h-0">
                      {video.title}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          {count > 1 && (
            <p className="mt-4 text-center text-xs text-forest/60 sm:hidden">
              Swipe to see the next one
            </p>
          )}
        </div>
      </FlowSection>
    </section>
  );
}

export default ScentTalk;
