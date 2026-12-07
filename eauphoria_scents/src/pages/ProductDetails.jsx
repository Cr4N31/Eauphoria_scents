import { ArrowLeft, Heart, ShoppingBag } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { useState } from "react";
import { shop } from "../data/shop";
import { useCart } from "../context/CartContext";
import FlowSection from "../shared/FlowSection";

const destinations = [
  { name: "Lagos State", fee: 3000 },
  { name: "Abuja (FCT)", fee: 4000 },
  { name: "Other states", fee: 5000 },
];

const formatPrice = (price) =>
  `₦${price.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function ProductDetails() {
  const { productId } = useParams();
  const product = shop.find((item) => item.id === productId);
  const navigate = useNavigate();
  const { addItem, wishlist, toggleWishlist } = useCart();
  const [destination, setDestination] = useState(destinations[0]);

  if (!product) {
    return (
      <main className="min-h-screen bg-[#F9F6ED] px-4 pb-16 pt-36 text-[#06503A] sm:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="font-serif text-3xl">We couldn’t find that scent.</p>
          <Link
            to="/shop"
            className="mt-5 inline-flex items-center gap-2 text-sm underline"
          >
            <ArrowLeft className="size-4" />
            Back to shop
          </Link>
        </div>
      </main>
    );
  }

  const saved = wishlist.some((item) => item.id === product.id);

  return (
    <main className="shop-ambient min-h-screen bg-[#F9F6ED] px-4 pb-16 pt-4 md:pt-8 text-[#06503A] sm:px-8">
      <div className="mx-auto max-w-6xl">
        <FlowSection delay={0.04}>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs text-[#06503A]/70 transition hover:text-[#06503A]"
          >
            <ArrowLeft className="size-4" />
            Back to shop
          </Link>
        </FlowSection>

        <FlowSection
          delay={0.08}
          className="mt-6 grid items-start gap-8 lg:grid-cols-2 lg:gap-14"
        >
          <div className="overflow-hidden rounded-3xl bg-white/70 shadow-[0_16px_44px_-28px_rgba(6,80,58,0.5)]">
            <img
              src={product.image}
              alt={product.name}
              className="aspect-square size-full object-contain"
            />
          </div>

          <section className="pt-2 sm:pt-5">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#06503A]/65">
              {product.category}
            </p>
            <h1 className="mt-2 font-serif text-4xl font-normal sm:text-5xl">
              {product.name}
            </h1>
            <p className="mt-4 text-2xl text-[#06503A]">
              {formatPrice(product.price)}
            </p>

            <div className="mt-7 border-y border-[#06503A]/15 py-5">
              <h2 className="font-serif text-2xl font-normal">Overview</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                {product.description}
              </p>
            </div>

            <div className="mt-5">
              <label
                htmlFor="delivery-location"
                className="block text-[10px] uppercase tracking-[0.22em] text-[#06503A]/65"
              >
                Shipping to
              </label>
              <select
                id="delivery-location"
                value={destination.name}
                onChange={(event) =>
                  setDestination(
                    destinations.find(
                      (item) => item.name === event.target.value,
                    ),
                  )
                }
                className="mt-2 w-full rounded-xl border border-[#06503A]/20 bg-white/70 px-4 py-3 text-sm text-[#06503A] outline-none focus:border-[#06503A]"
              >
                {destinations.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-neutral-600">Estimated shipping</span>
                <span className="font-medium">
                  {formatPrice(destination.fee)}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-neutral-500">
                Delivery fee is an estimate and may vary by exact address.
              </p>
            </div>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  addItem(product);
                  navigate("/cart");
                }}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#06503A] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              >
                <ShoppingBag className="size-4" />
                Add to bag
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-pressed={saved}
                aria-label={
                  saved
                    ? `Remove ${product.name} from wishlist`
                    : `Add ${product.name} to wishlist`
                }
                className="grid size-12 shrink-0 place-items-center rounded-full border border-[#06503A]/20 bg-white/60 transition hover:bg-white"
              >
                <Heart
                  className={`size-5 ${saved ? "fill-red-500 text-red-500" : "text-[#06503A]"}`}
                />
              </button>
            </div>
          </section>
        </FlowSection>
      </div>
    </main>
  );
}

export default ProductDetails;
