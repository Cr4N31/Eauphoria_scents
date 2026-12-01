import Header from "./shared/Header";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Guide from "./pages/Guide";
import { Routes, Route } from "react-router";
import { CartProvider } from "./context/CartContext";
import Cart from "./pages/Cart";
import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router";

function PageTransitionCurtain() {
  const { pathname } = useLocation();
  const curtainRef = useRef(null);
  const animationRef = useRef(null);
  const previousPath = useRef(pathname);

  useLayoutEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;

    const curtain = curtainRef.current;
    if (!curtain) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    animationRef.current?.cancel();
    curtain.style.transform = "translateX(-100%)";
    const animation = curtain.animate(
      [
        { transform: "translateX(-100%)", offset: 0 },
        { transform: "translateX(0%)", offset: 0.42 },
        { transform: "translateX(0%)", offset: 0.58 },
        { transform: "translateX(100%)", offset: 1 },
      ],
      {
        duration: 850,
        easing: "cubic-bezier(0.76, 0, 0.24, 1)",
        fill: "forwards",
      },
    );

    animation.onfinish = () => {
      curtain.style.transform = "translateX(100%)";
      animationRef.current = null;
      animation.cancel();
    };
    animationRef.current = animation;
  }, [pathname]);

  return (
    <div
      ref={curtainRef}
      aria-hidden="true"
      className="page-transition-curtain pointer-events-none fixed inset-0 z-[60] bg-[#50c878]"
      style={{ transform: "translateX(-100%)" }}
    />
  );
}

function App() {
  return (
    <CartProvider>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/guide" element={<Guide />} />
        <Route path="/cart" element={<Cart />} />
      </Routes>
      <PageTransitionCurtain />
    </CartProvider>
  );
}

export default App;
