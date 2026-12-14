import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { useCart } from "../context/CartContext";
import { useEffect, useRef, useState } from "react";
import FlowSection from "../shared/FlowSection";

const formatPrice = (price) => `₦${price.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Cart() {
  const { items, updateQuantity, removeItem, clearCart } = useCart();
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <main className="min-h-screen bg-[#202020] px-4 pb-16 pt-10 text-[#f3f0e9] sm:px-8 sm:pt-14">
      <div className="mx-auto max-w-6xl">
        <FlowSection delay={0.04}>
          <Link to="/shop" className="inline-flex items-center gap-2 text-xs text-white/60 transition hover:text-[#E0B790]"><ArrowLeft className="size-4" /> Continue shopping</Link>
        </FlowSection>
        <FlowSection as="header" delay={0.08} className="mt-6 flex items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#E0B790]">Eauphoria · your selection</p>
            <h1 className="mt-1 font-serif text-4xl font-normal sm:text-5xl">Shopping bag <span className="font-sans text-base text-white/40">({items.reduce((sum, item) => sum + item.quantity, 0)})</span></h1>
          </div>
          {items.length > 0 && <button type="button" onClick={clearCart} className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/55 transition hover:border-white/35 hover:text-white">Clear bag</button>}
        </FlowSection>

        {items.length === 0 ? (
          <FlowSection as="section" delay={0.14} className="py-20 text-center">
            <ShoppingBag className="mx-auto size-10 text-white/25" />
            <h2 className="mt-5 font-serif text-2xl font-normal">Your bag is waiting</h2>
            <p className="mt-2 text-sm text-white/50">Explore the collection and find a scent that feels like you.</p>
            <Link to="/shop" className="mt-6 inline-flex rounded-full bg-[#06503A] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90">Explore fragrances</Link>
          </FlowSection>
        ) : (
          <FlowSection as="div" delay={0.12} className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8">
            <section aria-label="Items in your bag">
              <div className="mb-3 hidden grid-cols-[minmax(0,1fr)_7rem_7rem] px-4 text-[10px] uppercase tracking-[0.2em] text-white/35 sm:grid"><span>Product</span><span className="text-center">Quantity</span><span className="text-right">Total</span></div>
            <ul className="space-y-3">
              {items.map((item, index) => (
                <CartItem key={item.id} item={item} index={index} updateQuantity={updateQuantity} removeItem={removeItem} />
              ))}
            </ul>
            </section>

            <FlowSection as="aside" delay={0.18} className="h-fit rounded-2xl border border-white/10 bg-[#292929] p-5 sm:p-6 lg:sticky lg:top-8">
              <p className="text-[10px] uppercase tracking-[0.25em] text-[#E0B790]">At a glance</p>
              <h2 className="mt-1 font-serif text-2xl font-normal">Order summary</h2>
              <div className="mt-6 flex justify-between text-sm text-white/60"><span>Subtotal</span><span className="text-white">{formatPrice(subtotal)}</span></div>
              <div className="mt-3 flex justify-between text-xs text-white/45"><span>Delivery</span><span>Calculated later</span></div>
              <div className="my-5 border-t border-white/10" />
              <div className="flex justify-between font-medium"><span>Total</span><span className="text-[#E0B790]">{formatPrice(subtotal)}</span></div>
              <Link to="/checkout" className="mt-6 inline-flex w-full justify-center rounded-full bg-[#06503A] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90">Continue to checkout</Link>
              <p className="mt-3 text-center text-[10px] leading-relaxed text-white/35">Your selected fragrances are saved in this browser.</p>
            </FlowSection>
          </FlowSection>
        )}
      </div>
    </main>
  );
}

function CartItem({ item, index, updateQuantity, removeItem }) {
  const imageRef = useRef(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    if (imageRef.current?.complete) setImageLoaded(true);
  }, []);

  return (
    <FlowSection as="li" delay={Math.min(index * 0.06, 0.3)} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 rounded-2xl border border-white/10 bg-[#292929] p-3 sm:grid-cols-[6.5rem_minmax(0,1fr)_7rem_7rem] sm:items-center sm:gap-4 sm:p-4">
      <div className="grid size-[5.5rem] place-items-center overflow-hidden rounded-xl bg-[#202020] sm:size-[6.5rem]">
        <img ref={imageRef} src={item.image} alt={item.name} onLoad={() => setImageLoaded(true)} className={`guide-image-fade h-full w-full object-contain ${imageLoaded ? "is-loaded" : ""}`} />
      </div>
      <div className="flex min-w-0 flex-col justify-center">
        <p className="line-clamp-2 font-serif text-base sm:text-lg">{item.name}</p>
        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-white/45">{Array.isArray(item.description) ? item.description[0] : item.description}</p>
        <p className="mt-2 text-xs text-white/70 sm:hidden">{formatPrice(item.price)} each</p>
        <button type="button" onClick={() => removeItem(item.id)} className="mt-2 inline-flex w-fit items-center gap-1.5 text-[10px] text-white/40 transition hover:text-red-300"><Trash2 className="size-3" /> Remove</button>
      </div>
      <div className="col-start-1 row-start-2 flex items-center rounded-full border border-white/15 sm:col-auto sm:row-auto sm:justify-self-center">
        <button type="button" aria-label={`Decrease ${item.name} quantity`} onClick={() => updateQuantity(item.id, item.quantity - 1)} className="grid size-8 place-items-center text-white/70 transition hover:text-white"><Minus className="size-3.5" /></button>
        <span className="w-7 text-center text-xs">{item.quantity}</span>
        <button type="button" aria-label={`Increase ${item.name} quantity`} onClick={() => updateQuantity(item.id, item.quantity + 1)} className="grid size-8 place-items-center text-white/70 transition hover:text-white"><Plus className="size-3.5" /></button>
      </div>
      <div className="col-start-2 row-start-2 flex items-center justify-end pr-1 text-right sm:col-auto sm:row-auto sm:block sm:pr-0">
        <span className="text-[10px] text-white/40 sm:hidden">Line total&nbsp; </span>
        <span className="text-sm font-medium text-[#E0B790]">{formatPrice(item.price * item.quantity)}</span>
        <span className="mt-1 hidden text-[10px] text-white/35 sm:block">{formatPrice(item.price)} each</span>
      </div>
    </FlowSection>
  );
}

export default Cart;
