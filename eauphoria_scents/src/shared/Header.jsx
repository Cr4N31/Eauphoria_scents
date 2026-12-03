import { ChevronDown, Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useCart } from "../context/CartContext";
import { motion as Motion, useReducedMotion } from "motion/react";

const shopCategories = [
  { name: "Perfumes", href: "/shop?category=perfumes" },
  { name: "Oil perfumes", href: "/shop?category=oil-perfumes" },
  { name: "Diffusers", href: "/shop?category=diffusers" },
  { name: "Humidifiers", href: "/shop?category=humidifiers" },
  { name: "Candles", href: "/shop?category=scented-candles" },
];

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop", dropdown: shopCategories },
  { name: "Shop all", href: "/shop", exact: true },
  { name: "Contact us", href: "/contact" },
  { name: "Track your order", href: "/track-order" },
];

const iconButton =
  "relative grid size-9 place-items-center rounded-full text-[#06503A] transition hover:bg-[#06503A]/10";

function Logo({ compact }) {
  return (
    <Link
      to="/"
      aria-label="Eauphoria Scents home"
      className="inline-flex shrink-0 flex-col items-center leading-none text-[#06503A]"
    >
      <span
        className={`relative font-serif uppercase tracking-[0.12em] transition-[font-size] duration-300 ${
          compact ? "text-xl" : "text-2xl sm:text-[1.7rem]"
        }`}
      >
        Eauphoria
        <sup className="absolute -right-3 top-0 text-[9px] tracking-normal">
          ®
        </sup>
      </span>
      <span
        className={`overflow-hidden font-sans text-[10px] uppercase tracking-[0.3em] transition-[max-height,opacity] duration-300 ${
          compact ? "max-h-0 opacity-0" : "max-h-5 pt-1 opacity-100"
        }`}
      >
        Scents
      </span>
    </Link>
  );
}

function Header() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  // Two thresholds (60 down, 10 up) so the header doesn't flicker near the edge.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled((prev) => (y > 60 ? true : y < 10 ? false : prev));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  const openSearch = () => {
    setMenuOpen(false);
    setSearchOpen(true);
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery("");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    navigate(`/shop?search=${encodeURIComponent(q)}`);
    closeSearch();
  };

  const linkIsActive = (link) => {
    if (link.exact) return pathname === link.href && !search;
    if (link.href === "/shop") return pathname.startsWith("/shop");
    return pathname === link.href;
  };

  const desktopLinkClass = (isActive) =>
    `relative flex items-center gap-1 py-2 font-sans text-[11px] uppercase tracking-[0.18em] text-[#06503A] transition-opacity hover:opacity-70 ${
      isActive
        ? "after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-[#06503A]"
        : ""
    }`;

  // Below lg the header always keeps the stacked layout; from lg up it
  // collapses into a single row once scrolled.
  const gridClass = scrolled
    ? "py-2 md:pb-0 md:pt-4 lg:py-2 lg:[grid-template-areas:'logo_nav_search_actions']"
    : "py-3 md:pb-0 md:pt-4";

  return (
    <Motion.header
      initial={shouldReduceMotion ? false : { y: -18 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 90, damping: 22 }}
      className={`fixed inset-x-0 top-0 z-50 border-b border-black/5 bg-[#F9F6ED] px-4 transition-shadow duration-300 sm:px-8 lg:px-12 ${
        scrolled ? "shadow-[0_8px_24px_-16px_rgba(6,80,58,0.35)]" : ""
      }`}
    >
      {searchOpen ? (
        <form
          role="search"
          onSubmit={handleSearch}
          onKeyDown={(e) => e.key === "Escape" && closeSearch()}
          className="mx-auto flex max-w-7xl items-center gap-3 py-3 md:py-5"
        >
          <Search
            aria-hidden="true"
            className="size-5 shrink-0 text-[#06503A]"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for perfumes, oils, candles…"
            aria-label="Search products"
            className="min-w-0 flex-1 bg-transparent font-sans text-base text-[#06503A] placeholder:text-[#06503A]/50 focus:outline-none md:text-lg"
          />
          <button
            type="submit"
            className="hidden bg-[#06503A] px-5 py-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-white transition hover:opacity-90 sm:block"
          >
            Search
          </button>
          <button
            type="button"
            aria-label="Close search"
            onClick={closeSearch}
            className={iconButton}
          >
            <X className="size-5" />
          </button>
        </form>
      ) : (
        <>
          <div
            className={`mx-auto flex max-w-7xl items-center transition-[padding] duration-300 md:grid md:grid-cols-[auto_1fr_auto_auto] md:gap-x-6 md:[grid-template-areas:'logo_._._.'_'search_._._actions'_'nav_nav_nav_nav'] ${gridClass}`}
          >
            <div className="md:[grid-area:logo]">
              <Logo compact={scrolled} />
            </div>

            <nav
              aria-label="Main navigation"
              className={`hidden md:block md:[grid-area:nav] ${
                scrolled ? "pb-2 lg:pb-0" : "pb-2"
              }`}
            >
              <ul
                className={`flex items-center justify-center ${
                  scrolled ? "gap-10 lg:gap-10" : "gap-10 lg:gap-16"
                }`}
              >
                {navLinks.map((link) => {
                  const isActive = linkIsActive(link);

                  if (link.dropdown) {
                    return (
                      <li key={link.name} className="group relative">
                        <Link
                          to={link.href}
                          aria-current={isActive ? "page" : undefined}
                          aria-haspopup="true"
                          className={desktopLinkClass(isActive)}
                        >
                          {link.name}
                          <ChevronDown
                            aria-hidden="true"
                            className="size-3 transition-transform group-hover:rotate-180 group-focus-within:rotate-180"
                          />
                        </Link>
                        <div className="invisible absolute left-1/2 top-full z-10 -translate-x-1/2 pt-2 opacity-0 transition duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                          <ul className="min-w-44 border border-black/5 bg-white py-2 shadow-[0_20px_40px_-20px_rgba(11,90,60,0.35)]">
                            {link.dropdown.map((item) => (
                              <li key={item.name}>
                                <Link
                                  to={item.href}
                                  className="block px-5 py-2 font-sans text-[11px] uppercase tracking-[0.18em] text-[#06503A] transition hover:bg-[#f8f5ea]"
                                >
                                  {item.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </li>
                    );
                  }

                  return (
                    <li key={link.name}>
                      <Link
                        to={link.href}
                        aria-current={isActive ? "page" : undefined}
                        className={desktopLinkClass(isActive)}
                      >
                        {link.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <button
              type="button"
              aria-label="Search"
              onClick={openSearch}
              className={`${iconButton} max-md:ml-auto md:[grid-area:search]`}
            >
              <Search className="size-[18px]" />
            </button>

            <div className="flex items-center gap-1 md:[grid-area:actions]">
              <Link to="/wishlist" aria-label="Wishlist" className={iconButton}>
                <Heart className="size-[18px] fill-red-500 text-red-500" />
              </Link>
              <Link to="/cart" aria-label="Shopping bag" className={iconButton}>
                <ShoppingBag className="size-[18px]" />
                {count > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-[#06503A] px-1 text-[9px] font-semibold leading-4 text-white">
                    {count}
                  </span>
                )}
              </Link>
            </div>

            <button
              type="button"
              aria-label={
                menuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((open) => !open)}
              className={`${iconButton} md:hidden`}
            >
              {menuOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </button>
          </div>

          {/* Mobile menu */}
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            aria-hidden={!menuOpen}
            inert={!menuOpen}
            className={`absolute inset-x-3 top-[calc(100%+0.25rem)] max-h-[75vh] overflow-y-auto rounded-2xl border border-[#06503A]/15 bg-white p-2 shadow-[0_20px_50px_-20px_rgba(6,80,58,0.35)] transition duration-200 ease-out md:hidden ${
              menuOpen
                ? "translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-2 opacity-0"
            }`}
          >
            <ul className="space-y-1">
              {navLinks.map((link) => {
                const isActive = linkIsActive(link);
                return (
                  <li key={link.name}>
                    <Link
                      to={link.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={`block rounded-xl px-4 py-3 font-sans text-xs uppercase tracking-[0.18em] text-[#06503A] ${
                        isActive
                          ? "bg-[#06503A] font-semibold text-white"
                          : "hover:bg-[#06503A]/10"
                      }`}
                    >
                      {link.name}
                    </Link>
                    {link.dropdown && (
                      <ul className="mb-1 ml-4 border-l border-[#06503A]/15 pl-2">
                        {link.dropdown.map((item) => (
                          <li key={item.name}>
                            <Link
                              to={item.href}
                              onClick={() => setMenuOpen(false)}
                              className="block rounded-lg px-3 py-2 font-sans text-xs text-[#06503A]/80 hover:bg-[#06503A]/10"
                            >
                              {item.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </>
      )}

      {/* Dims the page while search is open; click to dismiss */}
      {searchOpen && (
        <div
          aria-hidden="true"
          onClick={closeSearch}
          className="absolute inset-x-0 top-full h-screen bg-black/30"
        />
      )}
    </Motion.header>
  );
}

export default Header;
