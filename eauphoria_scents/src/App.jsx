import Header from "./shared/Header";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Guide from "./pages/Guide";
import Contact from "./pages/Contact";
import TrackOrder from "./pages/TrackOrder";
import PersonalData from "./pages/PersonalData";
import ConsentPolicy from "./pages/ConsentPolicy";
import CustomerService from "./pages/CustomerService";
import FAQ from "./pages/FAQ";
import ConsentPanel from "./pages/ConsentPanel";
import Footer from "./shared/Footer";
import { Routes, Route } from "react-router";
import { CartProvider } from "./context/CartContext";
import { StoreProvider } from "./context/StoreContext";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import ProductDetails from "./pages/ProductDetails";
import Checkout from "./pages/Checkout";
import Admin from "./pages/Admin";
import { useLocation } from "react-router";
import { useLayoutEffect, useState } from "react";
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

  useLayoutEffect(() => {
    const backgroundColor =
      transition.pageLocation.pathname === "/track-order"
        ? "#202020"
        : "#f9f6ed";
    const elements = [
      document.documentElement,
      document.body,
      document.getElementById("root"),
    ].filter(Boolean);
    const previousColors = elements.map(
      (element) => element.style.backgroundColor,
    );

    elements.forEach((element) => {
      element.style.backgroundColor = backgroundColor;
    });

    return () => {
      elements.forEach((element, index) => {
        element.style.backgroundColor = previousColors[index];
      });
    };
  }, [transition.pageLocation.pathname]);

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
  const pagePath = transition.pageLocation.pathname;
  const showSiteChrome =
    !["/cart", "/wishlist", "/checkout", "/admin"].includes(pagePath) &&
    !pagePath.startsWith("/product/");

  return (
    <StoreProvider>
      <CartProvider>
        {showSiteChrome && <Header />}
        <div className="overflow-x-clip">
          <Routes location={transition.pageLocation}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/guide" element={<Guide />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/product/:productId" element={<ProductDetails />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/track-order" element={<TrackOrder />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/privacy" element={<PersonalData />} />
            <Route path="/consent" element={<ConsentPolicy />} />
            <Route path="/customer-service" element={<CustomerService />} />
            <Route path="/faq" element={<FAQ />} />
          </Routes>
          <ConsentPanel />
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
    </StoreProvider>
  );
}

export default App;
