import GuideHero from "../components/guide/GuideHero";
import FragranceNotes from "../components/guide/FragranceNotes";
import VideoJournal from "../components/guide/VideoJournal";
import { guideSections } from "../components/guide/guideData";
import { useStore } from "../context/StoreContext";

function Guide() {
  const { guideVideos, guideVideosReady } = useStore();
  // Never fall back to demo clips — wait for Firestore, then show real videos only.
  const showJournal = guideVideosReady && guideVideos.length > 0;

  return (
    <main className="guide-page min-h-screen overflow-hidden bg-[#F9F6ED] text-[#06503A]">
      <GuideHero />
      <section
        aria-labelledby="fragrance-guide-sections"
        className="px-4 pb-20 sm:px-8 sm:pb-28 lg:px-12"
      >
        <div className="mx-auto max-w-7xl">
          <header className="mb-8 border-b border-[#06503A]/15 pb-5 sm:mb-10 sm:flex sm:items-end sm:justify-between sm:gap-8">
            <div>
              <p className="font-sans text-[10px] uppercase tracking-[0.28em] text-[#06503A]/70">
                A considered approach
              </p>
              <h2
                id="fragrance-guide-sections"
                className="mt-2 font-heading text-3xl font-medium text-[#06503A] sm:text-4xl"
              >
                The details make the difference.
              </h2>
            </div>
            <p className="mt-3 max-w-sm font-sans text-xs leading-relaxed text-neutral-600 sm:mt-0 sm:text-right">
              A few thoughtful cues for choosing, wearing, and caring for the
              fragrances you love.
            </p>
          </header>
          <div className="space-y-6 sm:space-y-10">
            {guideSections.map((section, index) => (
              <FragranceNotes
                key={section.id}
                section={section}
                index={index}
                reverse={index % 2 === 1}
              />
            ))}
          </div>
        </div>
      </section>

      {showJournal ? <VideoJournal videos={guideVideos} /> : null}
    </main>
  );
}

export default Guide;
