import { Menu, Search, X } from "lucide-react";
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

// Four links as in the design. Guide and order tracking sit in hover menus.
const navLinks = [
  { name: "Home", href: "/" },
  { name: "About", href: "/#about", sub: [{ name: "Guide", href: "/guide" }] },
  { name: "Shop", href: "/shop", sub: shopCategories },
  {
    name: "Contact",
    href: "/contact",
    sub: [{ name: "Track your order", href: "/track-order" }],
  },
];

const textStyle =
  "font-['Instrument_Sans'] text-xs font-medium uppercase tracking-[0.04em]";

const CREAM = "#F2EEE6";
const GREEN = "#06503A";
const ADAPT = "transition-[color,opacity] duration-300";

// A 1px canvas turns any CSS colour (hex, rgb, oklch) into RGB values.
const ctx = document
  .createElement("canvas")
  .getContext("2d", { willReadFrequently: true });

// true = dark, false = light, null = see-through.
function isDark(color) {
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  if (a < 128) return null;
  return 0.299 * r + 0.587 * g + 0.114 * b < 140;
}

// Looks through the layers under a point, ignoring the header itself.
function darkAt(x, y, header) {
  for (const el of document.elementsFromPoint(x, y)) {
    if (header.contains(el)) continue;
    // Manual override for photos and gradients.
    const forced = el.closest("[data-header-tone]");
    if (forced) return forced.dataset.headerTone === "dark";
    const dark = isDark(getComputedStyle(el).backgroundColor);
    if (dark !== null) return dark;
  }
  return false;
}

function Header() {
  const { pathname, search, hash, key } = useLocation();
  const navigate = useNavigate();
  const { count, wishlist } = useCart();
  const reduceMotion = useReducedMotion();
  const inputRef = useRef(null);
  const headerRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const darkTheme = pathname === "/track-order";
  // Starting colour, used until the first background check.
  const color =
    pathname === "/" || darkTheme ? "text-[#F2EEE6]" : "text-[#06503A]";
  const panel = darkTheme
    ? "border-white/10 bg-[#2b2b2e] text-white"
    : "border-black/5 bg-white text-[#06503A]";

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled((prev) => (y > 60 ? true : y < 10 ? false : prev));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Colour each item to contrast with whatever is behind it.
  useEffect(() => {
    const header = headerRef.current;
    let frame = 0;
    const paint = () => {
      frame = 0;
      header.querySelectorAll("[data-adapt]").forEach((el) => {
        const { left, top, width, height } = el.getBoundingClientRect();
        if (!width) return;
        const dark = darkAt(left + width / 2, top + height / 2, header);
        el.style.color = dark ? CREAM : GREEN;
      });
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(paint);
    };
    schedule();
    // The timer catches late-loading content and sections that change colour.
    const timer = setInterval(schedule, 250);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname, searchOpen, menuOpen]);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname, search, hash]);

  // React Router doesn't scroll to #about by itself.
  useEffect(() => {
    if (!hash) return;
    document
      .getElementById(hash.slice(1))
      ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }, [pathname, hash, key, reduceMotion]);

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

  const openSearch = () => {
    setMenuOpen(false);
    setSearchOpen(true);
  };

  const isActive = (href) => href !== "/" && pathname.startsWith(href);

  return (
    <Motion.header
      ref={headerRef}
      initial={reduceMotion ? false : { y: -18 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 90, damping: 22 }}
      className={`fixed inset-x-0 top-0 z-50 bg-transparent px-5 lg:px-10 ${color}`}
    >
      {searchOpen ? (
        <form
          role="search"
          onSubmit={handleSearch}
          onKeyDown={(e) => e.key === "Escape" && closeSearch()}
          className={`-mx-5 flex h-16 items-center gap-3 px-5 lg:-mx-10 lg:px-10 ${panel}`}
        >
          <Search aria-hidden="true" className="size-5 shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for perfumes, oils, candles…"
            aria-label="Search products"
            className="min-w-0 flex-1 bg-transparent font-['Instrument_Sans'] text-base placeholder:text-current/50 focus:outline-none"
          />
          <button type="submit" className={`hidden sm:block ${textStyle}`}>
            Search
          </button>
          <button type="button" aria-label="Close search" onClick={closeSearch}>
            <X className="size-5" />
          </button>
        </form>
      ) : (
        <div
          className={`grid grid-cols-[1fr_auto_1fr] items-center transition-[height] duration-300 ${
            scrolled || darkTheme ? "h-16" : "h-[90px]"
          }`}
        >
          {/* Left */}
          <div>
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((open) => !open)}
              data-adapt
              className={`grid size-9 place-items-center lg:hidden ${ADAPT}`}
            >
              {menuOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </button>

            <nav aria-label="Main navigation" className="hidden lg:block">
              <ul className="flex gap-8">
                {navLinks.map((link) => (
                  <li key={link.name} className="group relative">
                    <Link
                      to={link.href}
                      aria-current={isActive(link.href) ? "page" : undefined}
                      data-adapt
                      className={`block py-2 ${textStyle} ${ADAPT} hover:opacity-70 ${
                        isActive(link.href)
                          ? "underline underline-offset-8"
                          : ""
                      }`}
                    >
                      {link.name}
                    </Link>
                    {link.sub && (
                      <div className="invisible absolute left-0 top-full pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                        <ul
                          className={`min-w-48 border py-2 shadow-xl ${panel}`}
                        >
                          {link.sub.map((item) => (
                            <li key={item.name}>
                              <Link
                                to={item.href}
                                className={`block px-5 py-2 ${textStyle} hover:bg-current/5`}
                              >
                                {item.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Centre logo */}
          <Link
            to="/"
            aria-label="Eauphoria Scents home"
            data-adapt
            className={`font-['Instrument_Serif'] text-[26px] uppercase leading-none lg:text-[30px] ${ADAPT}`}
          >
            Eauphoria
          </Link>

          {/* Right */}
          <div className="flex items-center justify-end gap-3 lg:gap-8">
            <button
              type="button"
              aria-label="Search"
              onClick={openSearch}
              data-adapt
              className={`hover:opacity-70 ${textStyle} ${ADAPT}`}
            >
              <Search className="size-[18px] lg:hidden" />
              <span className="hidden lg:inline">Search</span>
            </button>
            {/* Appears only once something is saved */}
            {wishlist.length > 0 && (
              <Link
                to="/wishlist"
                data-adapt
                className={`hidden hover:opacity-70 lg:block ${textStyle} ${ADAPT}`}
              >
                Wishlist ({wishlist.length})
              </Link>
            )}
            <Link
              to="/cart"
              data-adapt
              className={`hover:opacity-70 ${textStyle} ${ADAPT}`}
            >
              Cart ({count})
            </Link>
          </div>
        </div>
      )}

      {/* Mobile menu */}
      {!searchOpen && menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className={`absolute inset-x-3 top-[calc(100%+0.25rem)] max-h-[75vh] overflow-y-auto border p-3 shadow-xl lg:hidden ${panel}`}
        >
          <ul>
            {[...navLinks, { name: "Wishlist", href: "/wishlist" }].map(
              (link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`block px-3 py-3 ${textStyle}`}
                  >
                    {link.name}
                  </Link>
                  {link.sub?.map((item) => (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="block px-7 py-2 font-['Instrument_Sans'] text-sm opacity-80"
                    >
                      {item.name}
                    </Link>
                  ))}
                </li>
              ),
            )}
          </ul>
        </nav>
      )}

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
