import { Play } from "lucide-react";
import { Link } from "react-router";
import { useStore } from "../../context/StoreContext";
import FlowSection from "../../shared/FlowSection";

// Renders nothing until the Firestore videos load. `featured: true` videos go first.
function ScentTalk() {
  const { guideVideos: videos, guideVideosReady } = useStore();
  if (!guideVideosReady || !videos?.length) return null;

  const picks = [
    ...videos.filter((v) => v.featured),
    ...videos.filter((v) => !v.featured),
  ].slice(0, 3);

  return (
    <section
      aria-labelledby="scent-talk-title"
      className="bg-white py-16 text-forest md:py-24"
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

          <ul className="mt-8 grid gap-5 sm:grid-cols-3">
            {picks.map((video) => (
              <li key={video.id}>
                <Link
                  to={`/guide?video=${encodeURIComponent(video.id)}`}
                  aria-label={`Watch: ${video.title}`}
                  className="group block focus-visible:outline-2 focus-visible:outline-offset-4"
                >
                  <div className="relative aspect-[11/7] overflow-hidden bg-deep">
                    {video.thumbnail && (
                      <img
                        src={video.thumbnail}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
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
                  <span className="mt-3 line-clamp-2 block text-base">
                    {video.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </FlowSection>
    </section>
  );
}

export default ScentTalk;
