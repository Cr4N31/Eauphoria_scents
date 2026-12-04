function Hero() {
  return (
    <section className="relative mx-auto px-4 md:px-12 py-8 min-h-[70svh] md:min-h-[115vh] flex flex-row justify-between items-center gap-8 ">
      <div className="flex flex-col gap-6 z-1 justify-center">
        <div className="flex flex-col gap-4">
          <h1 className="text-4xl md:text-[clamp(1rem,5vw,5rem)] leading-[1.05] uppercase text-[#06503A] font-semibold">
            <span className="font-serif font-[450]">
              Home of Luxury in <br className="hidden md:block" />{" "}
              <span className="text-[#E0B790]">scent.</span>
            </span>
          </h1>
          <p className="text-sm leading-relaxed md:text-xl md:leading-7">
            <span className="font-sans font-[400]">
              We sell all types of scents across Africa. From Nigeria to Egypt
              to Bali. <br className="hidden md:block" />
              Crafted for those who prefer to be seen
            </span>
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <a
            className="bg-[#06503A] rounded-xl hover:opacity-90 transition-all duration-250 ease-in-out text-white px-6 py-3 sm:py-2 text-center text-base sm:text-lg border-0"
            href="/shop"
          >
            Shop Now
          </a>
          <a
            className="border border-2 rounded-xl border-[#06503A] text-[#06503A] hover:bg-[#06503A]/10 transition-all duration-250 ease-in-out px-6 py-3 sm:py-2 text-center"
            href="/collections"
          >
            Explore Collections
          </a>
        </div>
      </div>

      <div className="hidden md:block absolute inset-0">
        <img
          className="w-full h-full object-contain"
          src="/background/perfume-bg-landscape.png"
          alt=""
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
export default Hero;
