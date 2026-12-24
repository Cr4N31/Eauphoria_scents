import { Heart, Plus } from "lucide-react";
import { Link } from "react-router";
import { useStore } from "../../context/StoreContext";
import { useCart } from "../../context/CartContext";
import FlowSection from "../../shared/FlowSection";

const PRODUCT_COUNT = 3;
const formatPrice = (n) =>
  `₦${n.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;
const round =
  "absolute grid size-10 place-items-center rounded-full bg-cream text-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream";

function FeaturedProducts() {
  const { products } = useStore();
  const { addItem, wishlist, toggleWishlist } = useCart();

  return (
    <section
      aria-labelledby="favourites-title"
      className="border-t border-cream/10 bg-deep py-16 text-center text-cream md:py-20"
    >
      <FlowSection>
        <div className="wrap">
          <h2
            id="favourites-title"
            className="display text-[clamp(1.75rem,3.2vw,2.6rem)]"
          >
            <span className="script block text-[2.2em] leading-none">
              Favourites
            </span>
            from the shelves
          </h2>

          <ul className="mx-auto mt-10 grid max-w-[1064px] gap-10 sm:grid-cols-3 sm:gap-5">
            {products.slice(0, PRODUCT_COUNT).map((product) => {
              const wished = wishlist.some((i) => i.id === product.id);
              return (
                <li key={product.id} className="mx-auto w-full max-w-[340px]">
                  <div className="relative">
                    <Link to={`/product/${product.id}`} className="group block">
                      <div className="arch aspect-[5/6] bg-leaf">
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          className="size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                        />
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      aria-pressed={wished}
                      aria-label={`${wished ? "Remove" : "Add"} ${product.name} ${wished ? "from" : "to"} wishlist`}
                      className={`${round} bottom-6 left-3`}
                    >
                      <Heart
                        aria-hidden="true"
                        className={`size-5 ${wished ? "fill-current" : ""}`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => addItem(product)}
                      aria-label={`Add ${product.name} to cart`}
                      className={`${round} bottom-6 right-3`}
                    >
                      <Plus aria-hidden="true" className="size-5" />
                    </button>
                  </div>
                  <h3 className="mt-4 text-base">
                    <Link
                      to={`/product/${product.id}`}
                      className="hover:underline"
                    >
                      {product.name}
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm">{formatPrice(product.price)}</p>
                </li>
              );
            })}
          </ul>

          <Link to="/shop" className="btn-line mt-10">
            View all
          </Link>
        </div>
      </FlowSection>
    </section>
  );
}

export default FeaturedProducts;
