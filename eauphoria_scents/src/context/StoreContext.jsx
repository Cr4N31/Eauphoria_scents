/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { shop as defaultProducts } from "../data/shop";
import { collections as defaultCollections } from "../data/collection";

const StoreContext = createContext(null);

const PRODUCTS_KEY = "eauphoria-products";
const ORDERS_KEY = "eauphoria-orders";
const SHIPPING_KEY = "eauphoria-shipping-fees";
const COLLECTIONS_KEY = "eauphoria-collections";
const VISITORS_KEY = "eauphoria-visitors";
const VISITOR_SESSION_KEY = "eauphoria-visitor-counted";

const DEFAULT_MONTHLY_VISITORS = [
  { month: "Jan", count: 420 },
  { month: "Feb", count: 510 },
  { month: "Mar", count: 640 },
  { month: "Apr", count: 590 },
  { month: "May", count: 720 },
  { month: "Jun", count: 815 },
  { month: "Jul", count: 790 },
  { month: "Aug", count: 910 },
  { month: "Sep", count: 980 },
  { month: "Oct", count: 1120 },
  { month: "Nov", count: 1290 },
  { month: "Dec", count: 1460 },
];

export const ORDER_STATUS_CONFIG = {
  Processing: {
    progress: 20,
    message: "Order received and being prepared",
  },
  Packed: {
    progress: 45,
    message: "Your package is packed and ready for dispatch",
  },
  "In Transit": {
    progress: 70,
    message: "Be patient, your package is on the way",
  },
  Delivered: {
    progress: 100,
    message: "Delivered to recipient",
  },
  Cancelled: {
    progress: 0,
    message: "This order has been cancelled",
  },
};

export const ORDER_STATUSES = Object.keys(ORDER_STATUS_CONFIG);

export const DEFAULT_SHIPPING_DESTINATIONS = [
  { name: "Lagos State", fee: 3000 },
  { name: "Abuja (FCT)", fee: 4000 },
  { name: "Other states", fee: 5000 },
];

export const DEFAULT_ORDERS = [
  {
    id: "ORD-1042",
    status: "In Transit",
    statusMessage: "Be patient, your package is on the way",
    origin: "Oshodi, Lagos",
    destination: "Maigero, Kaduna",
    progress: 70,
    estimatedArrival: "29 December 2026",
    deliveryDays: 5,
    createdAt: "2026-12-10",
    paymentMethod: "PayPal",
    timeline: [
      {
        date: "26 Nov",
        time: "06:00",
        title: "Your package is packed by the courier",
        location: "Oshodi, Lagos",
      },
      {
        date: "30 Nov",
        time: "06:00",
        title: "Shipment has been created",
        location: "Oshodi, Lagos",
      },
      {
        date: "30 Nov",
        time: "06:00",
        title: "Order placed",
        location: "Oshodi, Lagos",
      },
    ],
    shipment: {
      carrier: "Eauphoria Nigeria",
      carrierAddress: "Eauphoria Registration and Training office",
      recipient: "Kennedy Kenechukwudi",
      trackingNumber: "08785547326r32",
      deliveryAddress: "Maigero, Kaduna",
    },
    items: [
      {
        id: "1",
        name: "Premium women's set",
        notes: "Oud, bergamot, amber",
        price: 17000,
        quantity: 2,
        image: "",
        href: "/shop",
      },
      {
        id: "2",
        name: "Premium men's set",
        notes: "Cedar, vetiver, musk",
        price: 25000,
        quantity: 1,
        image: "",
        href: "/shop",
      },
    ],
    shippingFee: 3000,
    discount: 1000,
  },
  {
    id: "ORD-1043",
    status: "Processing",
    statusMessage: "Order received and being prepared",
    origin: "Oshodi, Lagos",
    destination: "Lekki Phase 1, Lagos",
    progress: 20,
    estimatedArrival: "15 December 2026",
    deliveryDays: 2,
    createdAt: "2026-12-13",
    paymentMethod: "Mastercard",
    timeline: [
      {
        date: "13 Dec",
        time: "11:20",
        title: "Order placed",
        location: "Lekki Phase 1, Lagos",
      },
    ],
    shipment: {
      carrier: "Eauphoria Express",
      carrierAddress: "Victoria Island Dispatch Hub, Lagos",
      recipient: "Amaka Okafor",
      trackingNumber: "EAUPH-9920418",
      deliveryAddress: "14 Admiralty Way, Lekki Phase 1, Lagos",
    },
    items: [
      {
        id: "oil-perfume",
        name: "Oil Perfume",
        notes: "Oil perfumes",
        price: 12000,
        quantity: 2,
        image: "/assets/img/oilperfumes.webp",
        href: "/product/oil-perfume",
      },
      {
        id: "diffuser",
        name: "Home Diffuser",
        notes: "Diffusers",
        price: 18000,
        quantity: 1,
        image: "/assets/img/diffuser.png",
        href: "/product/diffuser",
      },
    ],
    shippingFee: 3000,
    discount: 0,
  },
  {
    id: "ORD-1041",
    status: "Delivered",
    statusMessage: "Delivered to recipient",
    origin: "Oshodi, Lagos",
    destination: "Wuse II, Abuja",
    progress: 100,
    estimatedArrival: "11 December 2026",
    deliveryDays: 0,
    createdAt: "2026-12-08",
    paymentMethod: "Google Pay",
    timeline: [
      {
        date: "11 Dec",
        time: "14:45",
        title: "Delivered to recipient",
        location: "Wuse II, Abuja",
      },
      {
        date: "09 Dec",
        time: "09:15",
        title: "Dispatched from Lagos hub",
        location: "Oshodi, Lagos",
      },
      {
        date: "08 Dec",
        time: "16:30",
        title: "Order placed",
        location: "Wuse II, Abuja",
      },
    ],
    shipment: {
      carrier: "Eauphoria Nigeria",
      carrierAddress: "Abuja Regional Hub, Wuse II",
      recipient: "Tunde Adeyemi",
      trackingNumber: "EAUPH-8812034",
      deliveryAddress: "Plot 28 Aminu Kano Crescent, Wuse II, Abuja",
    },
    items: [
      {
        id: "dior-homme-intense",
        name: "Dior Homme Intense",
        notes: "Perfumes",
        price: 12000,
        quantity: 1,
        image: "/assets/Dior.png",
        href: "/product/dior-homme-intense",
      },
      {
        id: "ajmal-oud-of-dubai",
        name: "Ajmal Oud of Dubai",
        notes: "Perfumes",
        price: 12000,
        quantity: 1,
        image: "/assets/Ajmal Oud of Dubai Perfume for Men 1.png",
        href: "/product/ajmal-oud-of-dubai",
      },
    ],
    shippingFee: 4000,
    discount: 0,
  },
  {
    id: "ORD-1040",
    status: "Packed",
    statusMessage: "Your package is packed and ready for dispatch",
    origin: "Oshodi, Lagos",
    destination: "GRA, Port Harcourt",
    progress: 45,
    estimatedArrival: "17 December 2026",
    deliveryDays: 4,
    createdAt: "2026-12-12",
    paymentMethod: "Cash on delivery",
    timeline: [
      {
        date: "13 Dec",
        time: "08:40",
        title: "Your package is packed by the courier",
        location: "Oshodi, Lagos",
      },
      {
        date: "12 Dec",
        time: "19:10",
        title: "Order placed",
        location: "GRA, Port Harcourt",
      },
    ],
    shipment: {
      carrier: "Eauphoria Nigeria",
      carrierAddress: "Eauphoria Registration and Training office",
      recipient: "Chidinma Eze",
      trackingNumber: "EAUPH-7745190",
      deliveryAddress: "22 Tombia Extension, GRA Phase 2, Port Harcourt",
    },
    items: [
      {
        id: "roja-danger-pour-homme",
        name: "Roja Parfums Danger, Pour Homme",
        notes: "Perfumes",
        price: 12000,
        quantity: 2,
        image: "/assets/Roja Parfums Danger, Pour Homme 1.png",
        href: "/product/roja-danger-pour-homme",
      },
    ],
    shippingFee: 5000,
    discount: 0,
  },
];

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors so the UI remains responsive.
  }
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatNowParts() {
  const now = new Date();
  const date = now.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
  const time = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return { date, time };
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() =>
    readStorage(PRODUCTS_KEY, defaultProducts),
  );
  const [orders, setOrders] = useState(() =>
    readStorage(ORDERS_KEY, DEFAULT_ORDERS),
  );
  const [shippingDestinations, setShippingDestinations] = useState(() =>
    readStorage(SHIPPING_KEY, DEFAULT_SHIPPING_DESTINATIONS),
  );
  const [collections, setCollections] = useState(() =>
    readStorage(COLLECTIONS_KEY, defaultCollections),
  );
  const [monthlyVisitors, setMonthlyVisitors] = useState(() => {
    const stored = readStorage(VISITORS_KEY, DEFAULT_MONTHLY_VISITORS);
    if (
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/admin") &&
      !sessionStorage.getItem(VISITOR_SESSION_KEY)
    ) {
      sessionStorage.setItem(VISITOR_SESSION_KEY, "1");
      const currentMonthIndex = new Date().getMonth();
      const updated = stored.map((entry, idx) =>
        idx === currentMonthIndex
          ? { ...entry, count: entry.count + 1 }
          : entry,
      );
      writeStorage(VISITORS_KEY, updated);
      return updated;
    }
    return stored;
  });

  useEffect(() => {
    writeStorage(PRODUCTS_KEY, products);
  }, [products]);

  useEffect(() => {
    writeStorage(ORDERS_KEY, orders);
  }, [orders]);

  useEffect(() => {
    writeStorage(SHIPPING_KEY, shippingDestinations);
  }, [shippingDestinations]);

  useEffect(() => {
    writeStorage(COLLECTIONS_KEY, collections);
  }, [collections]);

  useEffect(() => {
    writeStorage(VISITORS_KEY, monthlyVisitors);
  }, [monthlyVisitors]);

  // Keep open tabs (e.g. Home storefront + /admin) live-synced via storage events.
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === PRODUCTS_KEY) {
        setProducts(readStorage(PRODUCTS_KEY, defaultProducts));
      } else if (event.key === ORDERS_KEY) {
        setOrders(readStorage(ORDERS_KEY, DEFAULT_ORDERS));
      } else if (event.key === SHIPPING_KEY) {
        setShippingDestinations(
          readStorage(SHIPPING_KEY, DEFAULT_SHIPPING_DESTINATIONS),
        );
      } else if (event.key === COLLECTIONS_KEY) {
        setCollections(readStorage(COLLECTIONS_KEY, defaultCollections));
      } else if (event.key === VISITORS_KEY) {
        setMonthlyVisitors(readStorage(VISITORS_KEY, DEFAULT_MONTHLY_VISITORS));
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const value = useMemo(
    () => ({
      products,
      orders,
      shippingDestinations,
      collections,
      monthlyVisitors,
      addProduct(product) {
        const baseId = slugify(product.name) || `product-${Date.now()}`;
        setProducts((current) => {
          const idExists = current.some((item) => item.id === baseId);
          const id = idExists ? `${baseId}-${Date.now().toString().slice(-4)}` : baseId;
          return [
            {
              id,
              name: product.name.trim(),
              category: product.category,
              price: Number(product.price) || 0,
              image: product.image.trim() || "/assets/img/oilperfumes.webp",
              status: product.status?.length ? product.status : ["Popular"],
              description: product.description.trim(),
            },
            ...current,
          ];
        });
      },
      updateProduct(id, updates) {
        setProducts((current) =>
          current.map((item) =>
            item.id === id
              ? {
                  ...item,
                  ...updates,
                  price: Number(updates.price ?? item.price) || 0,
                }
              : item,
          ),
        );
      },
      deleteProduct(id) {
        setProducts((current) => current.filter((item) => item.id !== id));
      },
      resetProducts() {
        setProducts(defaultProducts);
      },
      updateOrderStatus(id, nextStatus) {
        const config = ORDER_STATUS_CONFIG[nextStatus];
        if (!config) return;
        const { date, time } = formatNowParts();
        setOrders((current) =>
          current.map((order) => {
            if (order.id !== id) return order;
            return {
              ...order,
              status: nextStatus,
              statusMessage: config.message,
              progress: config.progress,
              deliveryDays:
                nextStatus === "Delivered" || nextStatus === "Cancelled"
                  ? 0
                  : order.deliveryDays,
              timeline: [
                {
                  date,
                  time,
                  title: `Status updated to ${nextStatus}`,
                  location:
                    nextStatus === "Delivered"
                      ? order.destination
                      : order.origin,
                },
                ...order.timeline,
              ],
            };
          }),
        );
      },
      addOrderTimelineEvent(id, title, location) {
        if (!title.trim()) return;
        const { date, time } = formatNowParts();
        setOrders((current) =>
          current.map((order) =>
            order.id === id
              ? {
                  ...order,
                  timeline: [
                    {
                      date,
                      time,
                      title: title.trim(),
                      location: location.trim() || order.origin,
                    },
                    ...order.timeline,
                  ],
                }
              : order,
          ),
        );
      },
      deleteOrder(id) {
        setOrders((current) => current.filter((order) => order.id !== id));
      },
      resetOrders() {
        setOrders(DEFAULT_ORDERS);
      },
      updateShippingFee(name, fee) {
        const numericFee = Math.max(0, Number(fee) || 0);
        setShippingDestinations((current) =>
          current.map((dest) =>
            dest.name === name ? { ...dest, fee: numericFee } : dest,
          ),
        );
      },
      resetShippingFees() {
        setShippingDestinations(DEFAULT_SHIPPING_DESTINATIONS);
      },
      addCollection(collection) {
        const cleanName = collection.name.trim();
        const baseId = slugify(cleanName) || `collection-${Date.now()}`;
        const paragraphs = Array.isArray(collection.description)
          ? collection.description.filter((p) => p.trim())
          : String(collection.description || "")
              .split(/\n+/)
              .map((p) => p.trim())
              .filter(Boolean);
        const now = new Date();
        const postedOn = now.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
        });
        const postDate = `${now.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })}, ${now.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        })}`;

        setCollections((current) => {
          const idExists = current.some((item) => item.id === baseId);
          const id = idExists
            ? `${baseId}-${Date.now().toString().slice(-4)}`
            : baseId;
          return [
            {
              id,
              name: cleanName,
              description: paragraphs.length
                ? paragraphs
                : [`Discover ${cleanName} by Eauphoria Scents.`],
              price: Number(collection.price) || 12000,
              image:
                collection.image?.trim() ||
                "/assets/Stronger With You Absolutely For Men by Emporio Armani 1.png",
              theme: {
                background: collection.theme?.background || "#f4e5dc",
                accent: collection.theme?.accent || "#a75e3d",
                ink: collection.theme?.ink || "#492d25",
              },
              post: {
                handle: "Eauphoria",
                date: postDate,
                title: `${cleanName} Scents`,
                caption:
                  collection.caption?.trim() ||
                  paragraphs[0] ||
                  `Discover ${cleanName} by Eauphoria Scents.`,
                postedOn,
              },
            },
            ...current,
          ];
        });
      },
      updateCollection(id, updates) {
        setCollections((current) =>
          current.map((item) => {
            if (item.id !== id) return item;
            const cleanName = (updates.name ?? item.name).trim();
            const paragraphs = Array.isArray(updates.description)
              ? updates.description.filter((p) => p.trim())
              : typeof updates.description === "string"
                ? updates.description
                    .split(/\n+/)
                    .map((p) => p.trim())
                    .filter(Boolean)
                : item.description;
            return {
              ...item,
              name: cleanName,
              description: paragraphs.length ? paragraphs : item.description,
              price: Number(updates.price ?? item.price) || 0,
              image: updates.image?.trim() || item.image,
              theme: {
                background:
                  updates.theme?.background || item.theme.background,
                accent: updates.theme?.accent || item.theme.accent,
                ink: updates.theme?.ink || item.theme.ink,
              },
              post: {
                ...item.post,
                title: `${cleanName} Scents`,
                caption:
                  updates.caption !== undefined
                    ? updates.caption.trim() || item.post.caption
                    : item.post.caption,
              },
            };
          }),
        );
      },
      deleteCollection(id) {
        setCollections((current) => current.filter((item) => item.id !== id));
      },
    }),
    [products, orders, shippingDestinations, collections, monthlyVisitors],
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return context;
}
