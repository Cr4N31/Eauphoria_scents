import { Menu, ShoppingBag, UserRound, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router";
import { useCart } from "../context/CartContext";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  { name: "Guide", href: "/guide" },
  { name: "Contact", href: "/contact" },
];

function Header() {
  const { pathname, hash } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { count } = useCart();
  const onDarkPage = pathname === "/guide" || pathname === "/cart";
  const foreground = onDarkPage ? "text-white" : "text-[#25352a]";
  const linkIsActive = (link) => {
    const [linkPath, linkHash = ""] = link.href.split("#");
    const pathMatches =
      linkPath === "/shop"
        ? pathname.startsWith("/shop")
        : pathname === linkPath;
    return pathMatches && hash === (linkHash ? `#${linkHash}` : "");
  };
  const linkClass = (link) =>
    `relative block font-sans transition-colors duration-200 ${
      linkIsActive(link)
        ? "font-semibold text-bg"
        : onDarkPage
          ? "text-white/80 hover:text-bg"
          : "text-[#25352a]/75 hover:text-bg"
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 px-4 py-3.5 sm:px-8 sm:py-5 lg:px-12`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <Link to="/" aria-label="Eauphoria home" className="shrink-0">
          <span className="font-script text-3xl text-bg sm:text-4xl">
            Eauphoria
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden min-w-0 md:block">
          <ul className="flex items-center gap-5 lg:gap-8">
            {navLinks.map((link) => {
              const isActive = linkIsActive(link);
              return (
                <li key={link.name} className="shrink-0">
                  <Link
                    to={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`${linkClass(link)} py-2 text-sm ${isActive ? "after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-bg" : ""}`}
                  >
                    {link.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className={`grid size-10 place-items-center rounded-full border transition hover:bg-[#50c878]/10 md:hidden ${onDarkPage ? "border-white/30 text-white" : "border-black/20 text-[#25352a]"}`}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          <div className={`flex items-center gap-1 rounded-full border px-2 py-1 ${onDarkPage ? "border-white/35" : "border-black/30"}`}>
            <Link
              to="/cart"
              aria-label="Shopping bag"
              className={`relative rounded-full p-1.5 transition hover:bg-bg/90 ${foreground}`}
            >
              <ShoppingBag className="size-4 sm:size-[18px]" />
              {count > 0 && <span className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-full bg-[#50c878] px-1 text-[9px] font-semibold leading-4 text-[#15251a]">{count}</span>}
            </Link>
            <Link
              to="/account"
              aria-label="Account"
              className={`rounded-full p-1.5 transition hover:bg-bg/90 ${foreground}`}
            >
              <UserRound className="size-4 sm:size-[18px]" />
            </Link>
          </div>
        </div>
      </div>

      <nav
        id="mobile-navigation"
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        className={`absolute inset-x-3 top-[calc(100%-0.35rem)] rounded-2xl border p-2 shadow-[0_20px_50px_-20px_rgba(38,56,43,0.35)] backdrop-blur-xl transition duration-200 ease-out md:hidden ${onDarkPage ? "border-white/15 bg-[#202020]/[0.97]" : "border-[#dce5d8] bg-[#fafaf6]/[0.98]"} ${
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
                  className={`${linkClass(link)} rounded-xl px-4 py-3 text-sm ${isActive ? onDarkPage ? "bg-white/10" : "bg-[#e8f0e7]" : onDarkPage ? "hover:bg-white/5" : "hover:bg-[#f0f3ed]"}`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute inset-y-3 left-1 w-0.5 rounded-full bg-[#50c878]" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}

export default Header;
