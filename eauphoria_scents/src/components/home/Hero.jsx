function Hero() {
  return (
    <section className="relative mx-auto px-12 py-8 min-h-[115vh] flex flex-col justify-center gap-8 bg-[#F9F6ED]">
      <div className="flex flex-col gap-4">
        <h1 className="text-[clamp(1rem,5vw,5rem)] leading-[1.05] uppercase text-[#06503A] font-semibold">
          <span className="font-serif font-[450]">
            Home of Luxury in <br />{" "}
            <span className="text-[#E0B790]">scent.</span>
          </span>
        </h1>
        <p className="text-xl">
          <span className="font-sans font-[400]">
            We sell all types of scents across Africa. From Nigeria to Egypt to
            Bali. <br />
            Crafted for those who prefer to be seen
          </span>
        </p>
      </div>
      <div className="flex flex-row gap-4 items-center">
        <a
          className="bg-[#06503A] hover:opacity-90 transition-all duration-250 ease-in-out text-white px-6 py-2 text-lg border-0"
          href="/shop"
        >
          Shop Now
        </a>
        <a
          className="border border-2 border-[#06503A] text-[#06503A] hover:bg-[#06503A]/10 transition-all duration-250 ease-in-out px-6 py-2"
          href="/collections"
        >
          Explore Collections
        </a>
      </div>
    </section>
  );
}
export default Hero;
