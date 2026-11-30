import About from "../components/home/About";
import Collections from "../components/home/Collection";
import ShopByMood from "../components/home/ShopByMood";
import CatalogPreview from "../components/home/CatalogPreview";
function Home() {
  return (
    <main className="bg-[#e8f0e7]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 -top-28 -z-10 size-[32rem] rounded-full bg-[#71956b]/20 blur-3xl"
      />
      <About />
      <Collections />
      <ShopByMood />
      <CatalogPreview />
    </main>
  );
}
export default Home;
