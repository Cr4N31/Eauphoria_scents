import { ArrowLeft, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useNavigate } from "react-router";
import { useCart } from "../context/CartContext";
import FlowSection from "../shared/FlowSection";

const formatPrice = (price) =>
  `₦${price.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Wishlist() {
  const navigate = useNavigate();
  const { wishlist, removeFromWishlist, addItem } = useCart();

  return (
    <main className="min-h-screen bg-[#202020] px-4 pb-16 pt-10 text-[#f3f0e9] sm:px-8 sm:pt-14">
      <div className="mx-auto max-w-6xl">
        <FlowSection delay={0.04}>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-xs text-white/60 transition hover:text-[#E0B790]"
          >
            <ArrowLeft className="size-4" />
            Back to previous page
          </button>
        </FlowSection>

        <FlowSection
          as="header"
          delay={0.08}
          className="mt-6 border-b border-white/10 pb-5"
        >
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#E0B790]">
            Eauphoria · saved scents
          </p>
          <h1 className="mt-1 font-serif text-4xl font-normal sm:text-5xl">
            Your wishlist{" "}
            <span className="font-sans text-base text-white/40">
              ({wishlist.length})
            </span>
          </h1>
        </FlowSection>

        {wishlist.length === 0 ? (
          <FlowSection as="section" delay={0.14} className="py-20 text-center">
            <Heart className="mx-auto size-10 text-white/25" />
            <h2 className="mt-5 font-serif text-2xl font-normal">
              Nothing saved just yet
            </h2>
            <p className="mt-2 text-sm text-white/50">
              Keep the scents you love close by.
            </p>
            <button
              type="button"
              onClick={() => navigate("/shop")}
              className="mt-6 inline-flex rounded-full bg-[#06503A] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Explore fragrances
            </button>
          </FlowSection>
        ) : (
          <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.map((product, index) => (
              <FlowSection
                as="li"
                key={product.id}
                delay={Math.min(index * 0.06, 0.3)}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#292929]"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="block aspect-[4/3] w-full bg-[#202020]"
                  aria-label={`View ${product.name}`}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="size-full object-contain"
                  />
                </button>
                <div className="p-4">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#E0B790]">
                    {product.category}
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-normal">
                    {product.name}
                  </h2>
                  <p className="mt-2 text-sm text-white/60">
                    {formatPrice(product.price)}
                  </p>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => addItem(product)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#06503A] px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
                    >
                      <ShoppingBag className="size-3.5" />
                      Add to bag
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="grid size-10 place-items-center rounded-full border border-white/15 text-white/60 transition hover:border-red-300/50 hover:text-red-300"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </FlowSection>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

export default Wishlist;
