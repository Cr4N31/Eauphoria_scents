import { Heart } from "lucide-react";
import { Link } from "react-router";
import { useStore } from "../../context/StoreContext";
import { useCart } from "../../context/CartContext";

const formatPrice = (price) =>
  `₦${price.toLocaleString("en-NG", { maximumFractionDigits: 0 })}.00`;

function ProductCard({ product, isWished, onToggleWish, onAddToCart }) {
  const { name, image, category, description, price, status } = product;

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-square overflow-hidden bg-[#f8f5ea]">
        <Link
          to={`/product/${product.id}`}
          aria-label={`View ${name}`}
          className="absolute inset-0"
        >
          <img
            src={image}
            alt={name}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {status[0] && (
          <span className="absolute bottom-3 left-3 rounded-full bg-[#1a1a1a] px-3 py-1 font-sans text-[10px] font-semibold uppercase tracking-wide text-white">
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
          className="absolute right-3 top-3 grid size-7 place-items-center text-neutral-700 transition hover:scale-110"
        >
          <Heart
            aria-hidden="true"
            className={`size-5 ${isWished ? "fill-red-500 text-red-500" : ""}`}
          />
        </button>
      </div>

      <div className="mt-3 flex flex-col items-center gap-1 text-center">
        <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-[#06503A]">
          {category}
        </p>
        <h3 className="font-sans text-sm font-medium text-[#06503A]">
          <Link to={`/product/${product.id}`} className="hover:underline">
            {name}
          </Link>
        </h3>
        <p className="line-clamp-2 min-h-8 font-sans text-xs leading-relaxed text-neutral-600">
          {description}
        </p>
        <p className="font-sans text-xs text-[#e9906a]">{formatPrice(price)}</p>
      </div>

      <button
        type="button"
        onClick={onAddToCart}
        className="mt-3 w-full bg-[#06503A] py-3 font-sans text-[11px] font-medium uppercase tracking-[0.15em] text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06503A]"
      >
        Add to cart
      </button>
    </article>
  );
}

function FeaturedProducts() {
  const { products } = useStore();
  const featuredProducts = products.slice(0, 4);
  const { addItem, wishlist, toggleWishlist } = useCart();

  return (
    <section className="relative isolate overflow-hidden bg-[#F9F6ED] px-4 py-8 sm:px-8 sm:py-10">
      <div className="text-center">
        <span className="font-script text-xl tracking-wide">Best Products</span>
        <h1 className="text-5xl uppercase text-[#06503A]">
          <span className="font-serif font-[400]">Best seller products</span>
        </h1>
        <p className="titlecase text-sm tracking-wide text-gray-600">
          <span className="font-sans font-[400]">
            The stylish and organised products
          </span>
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-6xl grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-4">
        {featuredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            isWished={wishlist.some((item) => item.id === product.id)}
            onToggleWish={() => toggleWishlist(product)}
            onAddToCart={() => addItem(product)}
          />
        ))}
      </div>
    </section>
  );
}

export default FeaturedProducts;
