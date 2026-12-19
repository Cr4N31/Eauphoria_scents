import { useState } from "react";
import { Heart, Plus } from "lucide-react";
import { Link } from "react-router";
import { useStore } from "../../context/StoreContext";
import { useCart } from "../../context/CartContext";

// How many products to show in the grid.
const PRODUCT_COUNT = 8;

const FAMILIES = [
  { id: "all", label: "All" },
  { id: "fresh", label: "Fresh" },
  { id: "sweet", label: "Sweet" },
  { id: "woody", label: "Woody" },
  { id: "oud", label: "Oud & amber" },
];

// Fallback guesses from the product text, used only when a product has no
// `scentFamily` field. Add `scentFamily: "fresh" | "sweet" | "woody" | "oud"`
// to your product data for exact results.
const KEYWORDS = {
  fresh: /fresh|citrus|aquatic|marine|grapefruit|lemon|mint/i,
  sweet: /sweet|vanilla|caramel|sugar|gourmand|cozy|cosy/i,
  woody: /wood|sandalwood|cedar|vetiver/i,
  oud: /oud|amber/i,
};

const getFamily = (product) => {
  const explicit = product.scentFamily?.toLowerCase();
  if (explicit) return explicit;
  const text = `${product.name} ${product.description ?? ""}`;
  return Object.keys(KEYWORDS).find((id) => KEYWORDS[id].test(text)) ?? null;
};

const familyLabel = (id) => FAMILIES.find((f) => f.id === id)?.label;

const formatPrice = (price) =>
  `₦${price.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;

function ProductCard({
  product,
  family,
  isDimmed,
  isWished,
  onToggleWish,
  onAddToCart,
}) {
  const { name, image, category, description, price, status } = product;
  const meta = [familyLabel(family), category].filter(Boolean).join(" · ");

  return (
    <article
      className={`group flex flex-col transition-[opacity,filter] duration-300 motion-reduce:transition-none ${
        isDimmed ? "opacity-20 grayscale" : ""
      }`}
    >
      <div className="relative aspect-square overflow-hidden rounded-[20px] bg-[#EFE9DA]">
        <Link
          to={`/product/${product.id}`}
          aria-label={`View ${name}`}
          className="absolute inset-0 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#06503A]"
        >
          <img
            src={image}
            alt={name}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />
        </Link>

        {status?.[0] && (
          <span className="absolute bottom-3 left-3 rounded-full bg-[#06503A] px-3 py-1 font-sans text-[11px] font-semibold text-[#F9F6ED]">
            {status[0]}
          </span>
        )}

        <button
          type="button"
          onClick={onToggleWish}
          aria-pressed={isWished}
          aria-label={
            isWished
              ? `Remove ${name} from wishlist`
              : `Add ${name} to wishlist`
          }
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-[#F9F6ED]/90 text-[#06503A] transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06503A]"
        >
          <Heart
            aria-hidden="true"
            className={`size-[18px] ${isWished ? "fill-[#06503A]" : ""}`}
          />
        </button>
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        {meta && <p className="font-sans text-xs text-[#5b5a52]">{meta}</p>}
        <h3 className="mt-1 font-serif text-2xl leading-tight text-[#06503A]">
          <Link to={`/product/${product.id}`} className="hover:underline">
            {name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 min-h-8 font-sans text-xs leading-relaxed text-[#5b5a52]">
          {description}
        </p>

        <div className="mt-4 flex items-center justify-between">
          <span className="font-sans text-base font-bold text-[#06503A]">
            {formatPrice(price)}
          </span>
          <button
            type="button"
            onClick={onAddToCart}
            aria-label={`Add ${name} to cart`}
            className="grid size-11 place-items-center rounded-full bg-[#06503A] text-[#F9F6ED] transition hover:bg-[#043D2C] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#06503A]"
          >
            <Plus aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>
    </article>
  );
}

function FeaturedProducts() {
  const { products } = useStore();
  const { addItem, wishlist, toggleWishlist } = useCart();
  const [active, setActive] = useState("all");

  const items = products.slice(0, PRODUCT_COUNT).map((product) => ({
    product,
    family: getFamily(product),
  }));
  const matchCount =
    active === "all"
      ? items.length
      : items.filter((item) => item.family === active).length;

  return (
    <section
      aria-labelledby="find-your-scent-title"
      className="bg-[#F9F6ED] py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-[#06503A]">
          Find your scent
        </p>
        <h2
          id="find-your-scent-title"
          className="mt-3 font-serif text-[clamp(2.25rem,4.4vw,3.5rem)] font-medium leading-[1.05] text-[#06503A]"
        >
          What do you want to smell like?
        </h2>

        {/* Scent family chips: real radios, so arrow keys work */}
        <div
          role="radiogroup"
          aria-label="Scent family"
          className="mb-9 mt-7 flex flex-wrap gap-2.5"
        >
          {FAMILIES.map((family) => (
            <label key={family.id} className="relative">
              <input
                type="radio"
                name="scent-family"
                value={family.id}
                checked={active === family.id}
                onChange={() => setActive(family.id)}
                className="peer absolute inset-0 m-0 cursor-pointer opacity-0"
              />
              <span className="inline-flex min-h-11 items-center rounded-full border border-[#06503A] px-[22px] font-sans text-sm text-[#06503A] transition-colors peer-checked:bg-[#06503A] peer-checked:text-[#F9F6ED] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-[#06503A]">
                {family.label}
              </span>
            </label>
          ))}
        </div>

        <p className="sr-only" aria-live="polite">
          {matchCount} {matchCount === 1 ? "product matches" : "products match"}
        </p>

        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {items.map(({ product, family }) => (
            <ProductCard
              key={product.id}
              product={product}
              family={family}
              isDimmed={active !== "all" && family !== active}
              isWished={wishlist.some((item) => item.id === product.id)}
              onToggleWish={() => toggleWishlist(product)}
              onAddToCart={() => addItem(product)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturedProducts;
