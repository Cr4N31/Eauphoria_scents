import { Heart, ShoppingCart } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useCart } from "../../context/CartContext";
import { useEffect, useRef, useState } from "react";
import FlowSection from "../../shared/FlowSection";

const formatPrice = (price) =>
  `₦${price.toLocaleString("en-NG", { maximumFractionDigits: 0 })}.00`;

export default function ProductGrid({ products }) {
  if (products.length === 0) {
    return (
      <FlowSection className="rounded-3xl border border-[#06503A]/15 bg-white/70 px-6 py-16 text-center text-[#06503A]">
        <p className="font-serif text-2xl text-[#06503A]">
          More scents are on the way
        </p>
        <p className="mt-2 font-sans text-sm">
          Try another filter to browse the current collection.
        </p>
      </FlowSection>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} index={index} />
      ))}
    </div>
  );
}

function ProductCard({ product, index }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const imageRef = useRef(null);
  const { addItem, wishlist, toggleWishlist } = useCart();
  const navigate = useNavigate();
  const saved = wishlist.some((item) => item.id === product.id);

  useEffect(() => {
    if (imageRef.current?.complete) setImageLoaded(true);
  }, []);

  return (
    <FlowSection
      as="article"
      delay={Math.min(index * 0.06, 0.36)}
      className="group min-w-0"
    >
      <div className="relative isolate aspect-[4/5] overflow-hidden rounded-2xl bg-[linear-gradient(145deg,#211a14_0%,#57402e_58%,#06503A_100%)] shadow-[0_14px_32px_-18px_rgba(6,80,58,0.55)] sm:rounded-[1.35rem]">
        <Link
          to={`/product/${product.id}`}
          aria-label={`View ${product.name}`}
          className="absolute inset-0 flex items-center justify-center"
        >
          <img
            ref={imageRef}
            src={product.image}
            alt={product.name}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            className={`h-full w-full object-cover transition-[opacity,transform] duration-700 group-hover:scale-105 ${imageLoaded ? "opacity-100" : "opacity-0"}`}
          />
        </Link>

        <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-[#06503A] px-2.5 py-1 font-sans text-[9px] font-semibold text-white shadow-sm sm:left-3 sm:top-3">
          {product.status.includes("Hot Now") ? "Hot Now" : "Save"}
        </span>

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/85 via-black/65 to-transparent px-3 pb-3 pt-12 text-white sm:px-3.5 sm:pb-3.5">
          <div className="min-w-0">
            <p className="truncate font-serif text-sm leading-tight sm:text-base">
              {product.name}
            </p>
            <p className="mt-1 line-clamp-1 font-sans text-[9px] leading-snug text-white/75 sm:text-[10px]">
              {product.description}
            </p>
          </div>
          <button
            type="button"
            aria-pressed={saved}
            aria-label={
              saved ? `Unsave ${product.name}` : `Save ${product.name}`
            }
            onClick={() => toggleWishlist(product)}
            className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-red-600 shadow transition hover:scale-105 sm:size-9"
          >
            <Heart
              aria-hidden="true"
              className={`size-4 ${saved ? "fill-current" : ""}`}
            />
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            addItem(product);
            navigate("/cart");
          }}
          className="inline-flex min-w-0 items-center justify-between gap-3 rounded-full bg-white px-3 py-1.5 font-sans text-[10px] font-semibold text-[#06503A] shadow-sm transition hover:bg-[#06503A] hover:text-white md:px-4 md:text-sm"
        >
          Buy now
          <span className="grid size-4 place-items-center rounded-full bg-[#06503A] text-white group-hover:bg-white group-hover:text-[#06503A]">
            <ShoppingCart aria-hidden="true" className="size-2.5" />
          </span>
        </button>
        <span className="shrink-0 rounded-full border border-[#d6d4ce] bg-[#e9e7e1] px-2.5 py-1.5 font-sans md:text-[13px] text-[#51514b] sm:px-3 text-[10px]">
          {formatPrice(product.price)}
        </span>
      </div>
    </FlowSection>
  );
}
