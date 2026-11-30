import { ShoppingBag, UserRound } from "lucide-react";
import { Link, useLocation } from "react-router";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  { name: "Guide", href: "/guide" },
  { name: "Contact", href: "/contact" },
];

function Header() {
  const { pathname, hash } = useLocation();
  const onShopPage = pathname.startsWith("/shop");
  const foreground = "text-[#25352a]";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 px-4 py-4 sm:px-8 sm:py-5 lg:px-12`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <Link to="/" aria-label="Eauphoria home" className="shrink-0">
          <span className="font-script text-3xl text-bg sm:text-4xl">
            Eauphoria
          </span>
        </Link>

        <nav aria-label="Main navigation" className="min-w-0">
          <ul className="flex items-center gap-3 overflow-x-auto sm:gap-5 lg:gap-8">
            {navLinks.map((link) => {
              const [linkPath, linkHash = ""] = link.href.split("#");
              const isActive =
                pathname === linkPath &&
                hash === (linkHash ? `#${linkHash}` : "");
              return (
                <li key={link.name} className="shrink-0">
                  <Link
                    to={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative block py-2 font-sans text-[10px] transition-all duration-250 ease-in md:text-sm ${
                      isActive ? foreground : "text-black/70 hover:text-bg"
                    } ${isActive ? "text-bg after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-bg" : ""}`}
                  >
                    {link.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1 rounded-full border border-black/30 px-2 py-1">
          <Link
            to="/cart"
            aria-label="Shopping bag"
            className={`rounded-full p-1.5 transition hover:bg-bg/90 ${foreground}`}
          >
            <ShoppingBag className="size-4 sm:size-[18px]" />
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
    </header>
  );
}

export default Header;
