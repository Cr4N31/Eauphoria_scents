import GuideHero from "../components/guide/GuideHero";
import FragranceNotes from "../components/guide/FragranceNotes";
import { guideSections } from "../components/guide/guideData";

function Guide() {
  return (
    <main className="guide-page min-h-screen bg-[#F9F6ED] text-[#06503A]">
      <GuideHero />
      <div className="mx-auto max-w-6xl space-y-5 px-4 pb-16 sm:space-y-8 sm:px-8 lg:px-12">
        {guideSections.map((section, index) => (
          <FragranceNotes key={section.id} section={section} index={index} reverse={index % 2 === 1} />
        ))}
      </div>
    </main>
  );
}

export default Guide;
