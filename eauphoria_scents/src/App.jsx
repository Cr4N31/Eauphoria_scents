import Header from "./shared/Header";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Guide from "./pages/Guide";
import Contact from "./pages/Contact";
import Footer from "./shared/Footer";
import { Routes, Route } from "react-router";
import { CartProvider } from "./context/CartContext";
import Cart from "./pages/Cart";
import { useLocation } from "react-router";
import { useState } from "react";
import { motion as Motion, useReducedMotion } from "motion/react";

function App() {
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const [transition, setTransition] = useState(() => ({
    locationKey: location.key,
    pageLocation: location,
    targetLocation: location,
    phase: "idle",
  }));
  const locationChanged = transition.locationKey !== location.key;

  if (locationChanged || (shouldReduceMotion && transition.phase !== "idle")) {
    setTransition((current) => {
      if (current.locationKey !== location.key) {
        return {
          locationKey: location.key,
          pageLocation: shouldReduceMotion ? location : current.pageLocation,
          targetLocation: location,
          phase: shouldReduceMotion ? "idle" : "cover",
        };
      }

      return {
        ...current,
        pageLocation: current.targetLocation,
        phase: "idle",
      };
    });
  }

  const handleOverlayAnimationComplete = () => {
    setTransition((current) => {
      if (current.phase === "cover") {
        return {
          ...current,
          pageLocation: current.targetLocation,
          phase: "uncover",
        };
      }
      if (current.phase === "uncover") return { ...current, phase: "idle" };
      return current;
    });
  };
  const showSiteChrome = transition.pageLocation.pathname !== "/cart";

  return (
    <CartProvider>
      {showSiteChrome && <Header />}
      <div className="overflow-x-clip">
        <Routes location={transition.pageLocation}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </div>
      {showSiteChrome && <Footer />}
      {transition.phase !== "idle" && (
        <Motion.div
          aria-hidden="true"
          className="pointer-events-auto fixed inset-0 z-[100] bg-[#06503A]"
          initial={{ x: "100%" }}
          animate={{ x: transition.phase === "cover" ? "0%" : "-100%" }}
          transition={{
            type: "tween",
            duration: 0.65,
            ease: [0.22, 1, 0.36, 1],
          }}
          onAnimationComplete={handleOverlayAnimationComplete}
        />
      )}
    </CartProvider>
  );
}

export default App;
