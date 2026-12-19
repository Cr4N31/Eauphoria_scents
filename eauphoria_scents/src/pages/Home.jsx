import Hero from "../components/home/Hero";
import Marquee from "../shared/Marquee";
import Collections from "../components/home/Collection";
import CatalogPreview from "../components/home/CatalogPreview";
import FeaturedProducts from "../components/home/FeaturedProducts";
import PromoBanner from "../components/home/PromoBanner";
import Reviews from "../components/home/Reviews";
import FlowSection from "../shared/FlowSection";
import ScentTalk from "../components/home/ScentTalk";
function Home() {
  return (
    <main className="bg-[#F9F6ED]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 -top-28 -z-10 size-[32rem] rounded-full bg-[#06503A]/20 blur-3xl"
      />
      <FlowSection>
        <Hero />
      </FlowSection>
      <FlowSection delay={0.04}>
        <Marquee />
      </FlowSection>
      <FlowSection delay={0.08}>
        <CatalogPreview />
      </FlowSection>
      <FlowSection delay={0.12}>
        <Collections />
      </FlowSection>
      <FlowSection delay={0.16}>
        <FeaturedProducts />
      </FlowSection>
      <FlowSection delay={0.16}>
        <ScentTalk />
      </FlowSection>
      <FlowSection delay={0.2} once>
        <PromoBanner />
      </FlowSection>
      <FlowSection delay={0.24}>
        <Reviews />
      </FlowSection>
    </main>
  );
}
export default Home;
