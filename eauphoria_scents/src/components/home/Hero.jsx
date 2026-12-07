function Hero() {
  return (
    <section className="relative isolate mx-auto min-h-[70vh] md:min-h-[115vh] flex items-center overflow-hidden bg-[#F8F0E4] px-6 md:px-16 py-16">
      {/* Background visual */}
      <div
        className="
        absolute inset-x-0 bottom-0
        h-[48%]
        sm:h-[55%]
        md:inset-0 md:h-full
        z-0 pointer-events-none
      "
      >
        <img
          className="
            w-full h-full
            object-contain
            object-center
            md:object-cover md:object-center
          "
          src="/background/bg.png"
          alt=""
          aria-hidden="true"
        />
      </div>

      {/* Soft overlay for text readability */}
      <div
        className="
        absolute inset-0 z-[1]
        bg-gradient-to-b
        from-[#F8F0E4]
        via-[#F8F0E4]/95
        via-55%
        to-[#F8F0E4]/10
        md:bg-gradient-to-r
        md:from-[#F8F0E4]/70
        md:via-[#F8F0E4]/30
        md:to-transparent
        pointer-events-none
      "
      />

      {/* Hero content */}
      <div
        className="
        relative mt-16 md:0 z-10
        flex flex-col gap-4
        max-w-4xl
        w-full
        self-start
        md:self-auto
      "
      >
        <div className="flex flex-col gap-4">
          <span className="text-xl font-script md:text-4xl text-[#B99564] font-medium">
            The Eauphoria Edit
          </span>

          <h1 className="text-5xl uppercase md:text-[clamp(3rem,5.5vw,5.5rem)] leading-[1] text-[#06503A]">
            <span className="font-serif font-normal">
              Home of Luxury in
              <br />
              <span className="text-[#B99564]">scent.</span>
            </span>
          </h1>

          <p className="text-sm md:text-lg leading-relaxed text-[#34312B] max-w-3xl">
            <span className="font-sans font-normal">
              We sell all types of scents across Africa. From Nigeria to Egypt
              to Bali.
              <br className="hidden md:block" />
              Crafted for those who prefer to be seen.
            </span>
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <a
            className="bg-[#06503A] rounded-full hover:bg-[#043D2C] transition-all duration-300 text-white px-8 py-3.5 text-center"
            href="/shop"
          >
            Shop Now →
          </a>

          <a
            className="text-[#06503A] border-b border-[#06503A] pb-1 w-fit hover:opacity-70 transition-all"
            href="/collections"
          >
            Explore Collections
          </a>
        </div>
      </div>
    </section>
  );
}

export default Hero;
