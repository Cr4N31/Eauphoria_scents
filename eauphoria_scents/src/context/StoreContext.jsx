/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import {
  assertSupabaseConfigured,
  GUIDE_VIDEOS_BUCKET,
} from "../lib/supabase";
import { shop as defaultProducts } from "../data/shop";
import { collections as defaultCollections } from "../data/collection";

const StoreContext = createContext(null);

const VISITOR_SESSION_KEY = "eauphoria-visitor-counted";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const EMPTY_MONTHLY_VISITORS = MONTH_NAMES.map((month) => ({
  month,
  count: 0,
}));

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

export const DEFAULT_PROMO_BANNER = {
  tagline: "Fine Fragrance Collection",
  taglineBg: "#06503A",
  taglineText: "#FFFFFF",
  heading: "Contemporary fragrances designed for everyday elegance",
  description:
    "A curated range of premium fine fragrances, crafted for those who appreciate modern perfumery with a refined, long-lasting character.",
  ctaLabel: "Shop now",
  ctaHref: "/shop",
  bottleImage: "/assets/img/transparent_asset.png",
  backgroundImage: "/assets/img/background.avif",
  bottleAlt: "Eauphoria fragrance bottle",
};

export const DEFAULT_CONTACT = {
  eyebrow: "The Eauphoria concierge",
  heading: "Let's find a scent that feels like you.",
  subtext:
    "Ask about a fragrance, get help choosing your next signature scent, or reach out about an order. We're happy to help.",
  phoneTitle: "Call & WhatsApp",
  phone: "08075443106",
  hoursTitle: "Working Hours",
  hoursWeekday: "Mon to Sat: 9am-6pm",
  hoursWeekend: "Sunday: Closed",
  emailTitle: "Write to Us",
  email: "eauphoriascents@gmail.com",
};

function normalizeContact(data = {}) {
  return {
    eyebrow: String(data.eyebrow || DEFAULT_CONTACT.eyebrow),
    heading: String(data.heading || DEFAULT_CONTACT.heading),
    subtext: String(data.subtext || DEFAULT_CONTACT.subtext),
    phoneTitle: String(data.phoneTitle || DEFAULT_CONTACT.phoneTitle),
    phone: String(data.phone || DEFAULT_CONTACT.phone),
    hoursTitle: String(data.hoursTitle || DEFAULT_CONTACT.hoursTitle),
    hoursWeekday: String(data.hoursWeekday || DEFAULT_CONTACT.hoursWeekday),
    hoursWeekend: String(data.hoursWeekend || DEFAULT_CONTACT.hoursWeekend),
    emailTitle: String(data.emailTitle || DEFAULT_CONTACT.emailTitle),
    email: String(data.email || DEFAULT_CONTACT.email),
  };
}

export function contactPhoneHref(phone = "") {
  const digits = String(phone).replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : "tel:";
}

export function contactEmailHref(email = "") {
  const clean = String(email).trim();
  return clean ? `mailto:${clean}` : "mailto:";
}

const PROMO_BANNER_CACHE_KEY = "eauphoria-promo-banner-v1";

function normalizePromoBanner(data = {}) {
  return {
    tagline: String(data.tagline || DEFAULT_PROMO_BANNER.tagline),
    taglineBg: String(data.taglineBg || DEFAULT_PROMO_BANNER.taglineBg),
    taglineText: String(data.taglineText || DEFAULT_PROMO_BANNER.taglineText),
    heading: String(data.heading || DEFAULT_PROMO_BANNER.heading),
    description: String(data.description || DEFAULT_PROMO_BANNER.description),
    ctaLabel: String(data.ctaLabel || DEFAULT_PROMO_BANNER.ctaLabel),
    ctaHref: String(data.ctaHref || DEFAULT_PROMO_BANNER.ctaHref),
    // Keep empty when unset — never inject demo media over saved banners.
    bottleImage: String(data.bottleImage || ""),
    backgroundImage: String(data.backgroundImage || ""),
    bottleAlt: String(data.bottleAlt || DEFAULT_PROMO_BANNER.bottleAlt),
  };
}

function readPromoBannerCache() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROMO_BANNER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return normalizePromoBanner(parsed);
  } catch {
    return null;
  }
}

function writePromoBannerCache(banner) {
  if (typeof window === "undefined" || !banner) return;
  try {
    window.localStorage.setItem(
      PROMO_BANNER_CACHE_KEY,
      JSON.stringify(normalizePromoBanner(banner)),
    );
  } catch {
    // Ignore quota errors (large base64 images may not fit).
  }
}

export const DEFAULT_REVIEW_THEMES = [
  {
    label: "Warm Sand",
    background:
      "linear-gradient(145deg, rgba(224,183,144,0.28), rgba(249,246,237,0.82))",
    accent: "#06503A",
    ink: "#492d25",
  },
  {
    label: "Ice Blue",
    background:
      "linear-gradient(145deg, rgba(227,237,240,0.72), rgba(249,246,237,0.88))",
    accent: "#527f91",
    ink: "#243d49",
  },
  {
    label: "Sage",
    background:
      "linear-gradient(145deg, rgba(229,238,227,0.75), rgba(249,246,237,0.88))",
    accent: "#64834f",
    ink: "#30432b",
  },
  {
    label: "Blush",
    background:
      "linear-gradient(145deg, rgba(243,228,234,0.75), rgba(249,246,237,0.88))",
    accent: "#9e4d6c",
    ink: "#462332",
  },
];

export const DEFAULT_REVIEWS = [
  {
    id: "tanvisha-gupta",
    name: "Tanvisha Gupta",
    avatar: "/images/reviews/tanvisha.jpg",
    rating: 5,
    text: "I've tried a lot of fragrances, but this one genuinely stands out. It's subtle, long-lasting, and I keep getting compliments without it ever feeling overpowering.",
    theme: DEFAULT_REVIEW_THEMES[0],
  },
  {
    id: "tanya-banerjee",
    name: "Tanya Banerjee",
    avatar: "/images/reviews/tanya.jpg",
    rating: 5,
    text: "The scent feels incredibly well-balanced; fresh at first, then it settles into something warm and memorable. It's become part of my everyday routine.",
    theme: DEFAULT_REVIEW_THEMES[1],
  },
];

function slugify(text) {
  return String(text || "")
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

function estimateDelivery(destinationName = "") {
  const lower = destinationName.toLowerCase();
  const deliveryDays = lower.includes("lagos")
    ? 2
    : lower.includes("abuja")
      ? 3
      : 5;
  const arrivalDate = new Date();
  arrivalDate.setDate(arrivalDate.getDate() + deliveryDays);
  const estimatedArrival = arrivalDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return { deliveryDays, estimatedArrival };
}

function sortByOrderOrDate(list) {
  return [...list].sort((a, b) => {
    const aMs = typeof a.createdAtMs === "number" ? a.createdAtMs : 0;
    const bMs = typeof b.createdAtMs === "number" ? b.createdAtMs : 0;
    if (aMs !== bMs) return bMs - aMs;
    const aOrd = typeof a.sortOrder === "number" ? a.sortOrder : 9999;
    const bOrd = typeof b.sortOrder === "number" ? b.sortOrder : 9999;
    return aOrd - bOrd;
  });
}

function sortGuideVideos(list) {
  return [...list].sort((a, b) => {
    const aOrd = typeof a.sortOrder === "number" ? a.sortOrder : 9999;
    const bOrd = typeof b.sortOrder === "number" ? b.sortOrder : 9999;
    if (aOrd !== bOrd) return aOrd - bOrd;
    const aMs = typeof a.createdAtMs === "number" ? a.createdAtMs : 0;
    const bMs = typeof b.createdAtMs === "number" ? b.createdAtMs : 0;
    return aMs - bMs;
  });
}

const MAX_GUIDE_VIDEO_BYTES = 80 * 1024 * 1024;

async function uploadGuideVideoFile(file, videoId) {
  if (!file) throw new Error("No video file selected");
  if (file.size > MAX_GUIDE_VIDEO_BYTES) {
    throw new Error("Video must be 80MB or smaller");
  }

  const client = assertSupabaseConfigured();
  const safeName = String(file.name || "video.mp4").replace(
    /[^a-zA-Z0-9._-]/g,
    "_",
  );
  const path = `${videoId}/${Date.now()}-${safeName}`;

  const { error } = await client.storage
    .from(GUIDE_VIDEOS_BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || "video/mp4",
    });

  if (error) {
    throw new Error(error.message || "Failed to upload video to Supabase");
  }

  const { data } = client.storage.from(GUIDE_VIDEOS_BUCKET).getPublicUrl(path);
  if (!data?.publicUrl) {
    throw new Error("Upload succeeded but no public URL was returned");
  }

  return { url: data.publicUrl, path };
}

/** Compress a payment screenshot into a data URL small enough for Firestore. */
async function paymentProofToFirestoreImage(file) {
  if (!file) throw new Error("No payment screenshot selected");
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("Payment screenshot must be 8MB or smaller");
  }
  if (!String(file.type || "").startsWith("image/")) {
    throw new Error("Payment proof must be an image file");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const bitmap = await createImageBitmap(file);
    const maxWidth = 1200;
    const scale = Math.min(1, maxWidth / Math.max(bitmap.width, 1));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not process payment screenshot");
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    let quality = 0.72;
    let dataUrl = canvas.toDataURL("image/jpeg", quality);
    // Firestore docs max ~1MB; keep proof under ~700KB to leave room for order fields.
    while (dataUrl.length > 700_000 && quality > 0.35) {
      quality -= 0.1;
      dataUrl = canvas.toDataURL("image/jpeg", quality);
    }
    if (dataUrl.length > 900_000) {
      throw new Error(
        "Screenshot is too large after compression. Try a clearer, smaller image.",
      );
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function deleteGuideVideoFile(path) {
  if (!path) return;
  try {
    const client = assertSupabaseConfigured();
    const { error } = await client.storage
      .from(GUIDE_VIDEOS_BUCKET)
      .remove([path]);
    if (error) {
      console.error("Failed to delete guide video file:", error);
    }
  } catch (err) {
    console.error("Failed to delete guide video file:", err);
  }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(defaultProducts);
  const [orders, setOrders] = useState([]);
  const [shippingDestinations, setShippingDestinations] = useState(
    DEFAULT_SHIPPING_DESTINATIONS,
  );
  const [collections, setCollections] = useState(defaultCollections);
  const [reviews, setReviews] = useState(DEFAULT_REVIEWS);
  const [guideVideos, setGuideVideos] = useState([]);
  const [guideVideosReady, setGuideVideosReady] = useState(false);
  const [promoBanner, setPromoBanner] = useState(() => readPromoBannerCache());
  const [promoBannerReady, setPromoBannerReady] = useState(
    () => Boolean(readPromoBannerCache()),
  );
  const [contact, setContact] = useState(DEFAULT_CONTACT);
  const [contactInquiries, setContactInquiries] = useState([]);
  const [paymentProofs, setPaymentProofs] = useState({});
  const [monthlyVisitors, setMonthlyVisitors] = useState(
    EMPTY_MONTHLY_VISITORS,
  );
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState("");

  const productsRef = useRef(products);
  const ordersRef = useRef(orders);
  const shippingRef = useRef(shippingDestinations);
  const collectionsRef = useRef(collections);
  const reviewsRef = useRef(reviews);
  const guideVideosRef = useRef(guideVideos);
  const promoBannerRef = useRef(promoBanner);
  const contactRef = useRef(contact);

  useEffect(() => {
    productsRef.current = products;
  }, [products]);
  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);
  useEffect(() => {
    shippingRef.current = shippingDestinations;
  }, [shippingDestinations]);
  useEffect(() => {
    collectionsRef.current = collections;
  }, [collections]);
  useEffect(() => {
    reviewsRef.current = reviews;
  }, [reviews]);
  useEffect(() => {
    guideVideosRef.current = guideVideos;
  }, [guideVideos]);
  useEffect(() => {
    promoBannerRef.current = promoBanner;
  }, [promoBanner]);
  useEffect(() => {
    contactRef.current = contact;
  }, [contact]);

  // One-time initial seed of catalog/collections/shipping into Firestore if empty,
  // plus real-time listeners for all collections.
  useEffect(() => {
    let active = true;
    const year = new Date().getFullYear();
    const visitorsDocRef = doc(db, "analytics", `visitors-${year}`);
    const shippingDocRef = doc(db, "settings", "shipping");
    const promoBannerDocRef = doc(db, "settings", "promoBanner");
    const contactDocRef = doc(db, "settings", "contact");
    const initMetaRef = doc(db, "meta", "storeInit");

    const handleSnapshotError = (err) => {
      if (!active) return;
      console.error("Firestore sync error:", err);
      setSyncError(
        err?.message || "Unable to connect to Firebase Firestore.",
      );
      setLoading(false);
    };

    const seedIfNeeded = async () => {
      try {
        const metaSnap = await getDoc(initMetaRef);
        const meta = metaSnap.exists() ? metaSnap.data() : {};
        const updates = {};

        if (!meta.productsSeeded) {
          const prodSnap = await getDocs(collection(db, "products"));
          if (prodSnap.empty) {
            const batch = writeBatch(db);
            defaultProducts.forEach((item, index) => {
              batch.set(doc(db, "products", item.id), {
                ...item,
                sortOrder: index,
              });
            });
            await batch.commit();
          }
          updates.productsSeeded = true;
        }

        if (!meta.collectionsSeeded) {
          const colSnap = await getDocs(collection(db, "collections"));
          if (colSnap.empty) {
            const batch = writeBatch(db);
            defaultCollections.forEach((item, index) => {
              batch.set(doc(db, "collections", item.id), {
                ...item,
                sortOrder: index,
              });
            });
            await batch.commit();
          }
          updates.collectionsSeeded = true;
        }

        if (!meta.shippingSeeded) {
          const shipSnap = await getDoc(shippingDocRef);
          if (!shipSnap.exists()) {
            await setDoc(shippingDocRef, {
              destinations: DEFAULT_SHIPPING_DESTINATIONS,
            });
          }
          updates.shippingSeeded = true;
        }

        if (!meta.reviewsSeeded) {
          const revSnap = await getDocs(collection(db, "reviews"));
          if (revSnap.empty) {
            const batch = writeBatch(db);
            DEFAULT_REVIEWS.forEach((item, index) => {
              batch.set(doc(db, "reviews", item.id), {
                ...item,
                sortOrder: index,
              });
            });
            await batch.commit();
          }
          updates.reviewsSeeded = true;
        }

        if (!meta.promoBannerSeeded) {
          const promoSnap = await getDoc(promoBannerDocRef);
          if (!promoSnap.exists()) {
            // Seed structure only — no demo bottle/background that can flash later.
            await setDoc(promoBannerDocRef, {
              ...DEFAULT_PROMO_BANNER,
              bottleImage: "",
              backgroundImage: "",
            });
          }
          updates.promoBannerSeeded = true;
        }

        if (!meta.contactSeeded) {
          const contactSnap = await getDoc(contactDocRef);
          if (!contactSnap.exists()) {
            await setDoc(contactDocRef, DEFAULT_CONTACT);
          }
          updates.contactSeeded = true;
        }

        // Keep public phone/email current on Contact page + footer.
        if (!meta.contactDetailsV2) {
          await setDoc(
            contactDocRef,
            {
              phone: DEFAULT_CONTACT.phone,
              email: DEFAULT_CONTACT.email,
            },
            { merge: true },
          );
          updates.contactDetailsV2 = true;
        }

        if (Object.keys(updates).length > 0) {
          await setDoc(initMetaRef, updates, { merge: true });
        }
      } catch (err) {
        handleSnapshotError(err);
      }
    };

    seedIfNeeded();

    // Record real storefront visit once per browser session (excluding /admin).
    if (
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/admin") &&
      !sessionStorage.getItem(VISITOR_SESSION_KEY)
    ) {
      sessionStorage.setItem(VISITOR_SESSION_KEY, "1");
      const currentMonthName = MONTH_NAMES[new Date().getMonth()];
      setDoc(
        visitorsDocRef,
        { [currentMonthName]: increment(1) },
        { merge: true },
      ).catch((err) => {
        console.error("Failed to record visitor:", err);
      });
    }

    const unsubProducts = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        if (!active) return;
        const next = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setProducts(sortByOrderOrDate(next));
        setSyncError("");
        setLoading(false);
      },
      handleSnapshotError,
    );

    const unsubOrders = onSnapshot(
      collection(db, "orders"),
      (snapshot) => {
        if (!active) return;
        const next = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setOrders(next);
        setSyncError("");
        setLoading(false);
      },
      handleSnapshotError,
    );

    const unsubCollections = onSnapshot(
      collection(db, "collections"),
      (snapshot) => {
        if (!active) return;
        const next = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setCollections(sortByOrderOrDate(next));
        setSyncError("");
      },
      handleSnapshotError,
    );

    const unsubReviews = onSnapshot(
      collection(db, "reviews"),
      (snapshot) => {
        if (!active) return;
        const next = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setReviews(sortByOrderOrDate(next));
        setSyncError("");
      },
      handleSnapshotError,
    );

    const unsubGuideVideos = onSnapshot(
      collection(db, "guideVideos"),
      (snapshot) => {
        if (!active) return;
        const next = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setGuideVideos(sortGuideVideos(next));
        setGuideVideosReady(true);
        setSyncError("");
      },
      (err) => {
        if (!active) return;
        setGuideVideosReady(true);
        handleSnapshotError(err);
      },
    );

    const unsubShipping = onSnapshot(
      shippingDocRef,
      (snapshot) => {
        if (!active) return;
        const data = snapshot.data();
        if (Array.isArray(data?.destinations) && data.destinations.length > 0) {
          setShippingDestinations(data.destinations);
        }
      },
      handleSnapshotError,
    );

    const unsubPromoBanner = onSnapshot(
      promoBannerDocRef,
      (snapshot) => {
        if (!active) return;
        if (!snapshot.exists()) {
          // Wait for seed/admin write — never paint demo content here.
          return;
        }
        const next = normalizePromoBanner(snapshot.data() || {});
        setPromoBanner(next);
        setPromoBannerReady(true);
        writePromoBannerCache(next);
        setSyncError("");
      },
      (err) => {
        if (!active) return;
        // Keep cache if we have it; otherwise stay on placeholder.
        if (!promoBannerRef.current) {
          setPromoBannerReady(false);
        }
        handleSnapshotError(err);
      },
    );

    const unsubContact = onSnapshot(
      contactDocRef,
      (snapshot) => {
        if (!active) return;
        if (!snapshot.exists()) {
          setContact(DEFAULT_CONTACT);
          return;
        }
        setContact(normalizeContact(snapshot.data() || {}));
        setSyncError("");
      },
      handleSnapshotError,
    );

    const unsubContactInquiries = onSnapshot(
      collection(db, "contactInquiries"),
      (snapshot) => {
        if (!active) return;
        const next = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setContactInquiries(next);
        setSyncError("");
      },
      handleSnapshotError,
    );

    const unsubPaymentProofs = onSnapshot(
      collection(db, "paymentProofs"),
      (snapshot) => {
        if (!active) return;
        const next = {};
        snapshot.docs.forEach((d) => {
          next[d.id] = { id: d.id, ...d.data() };
        });
        setPaymentProofs(next);
        setSyncError("");
      },
      handleSnapshotError,
    );

    const unsubVisitors = onSnapshot(
      visitorsDocRef,
      (snapshot) => {
        if (!active) return;
        const data = snapshot.data() || {};
        setMonthlyVisitors(
          MONTH_NAMES.map((month) => ({
            month,
            count: Number(data[month]) || 0,
          })),
        );
      },
      handleSnapshotError,
    );

    return () => {
      active = false;
      unsubProducts();
      unsubOrders();
      unsubCollections();
      unsubReviews();
      unsubGuideVideos();
      unsubShipping();
      unsubPromoBanner();
      unsubContact();
      unsubContactInquiries();
      unsubPaymentProofs();
      unsubVisitors();
    };
  }, []);

  const value = useMemo(
    () => ({
      products,
      orders,
      shippingDestinations,
      collections,
      reviews,
      guideVideos,
      guideVideosReady,
      promoBanner,
      promoBannerReady,
      contact,
      contactInquiries,
      paymentProofs,
      monthlyVisitors,
      loading,
      syncError,
      async addProduct(product) {
        const baseId = slugify(product.name) || `product-${Date.now()}`;
        const idExists = productsRef.current.some((item) => item.id === baseId);
        const id = idExists
          ? `${baseId}-${Date.now().toString().slice(-4)}`
          : baseId;
        const newProduct = {
          id,
          name: product.name.trim(),
          category: product.category,
          price: Number(product.price) || 0,
          image: product.image.trim() || "/assets/img/oilperfumes.webp",
          status: product.status?.length ? product.status : ["Popular"],
          description: product.description.trim(),
          createdAtMs: Date.now(),
        };
        await setDoc(doc(db, "products", id), newProduct);
        return newProduct;
      },
      async updateProduct(id, updates) {
        const current = productsRef.current.find((item) => item.id === id);
        if (!current) return;
        const next = {
          ...current,
          ...updates,
          price: Number(updates.price ?? current.price) || 0,
        };
        await setDoc(doc(db, "products", id), next, { merge: true });
      },
      async deleteProduct(id) {
        await deleteDoc(doc(db, "products", id));
      },
      async resetProducts() {
        const existingSnap = await getDocs(collection(db, "products"));
        const batch = writeBatch(db);
        existingSnap.docs.forEach((d) => batch.delete(d.ref));
        defaultProducts.forEach((item, index) => {
          batch.set(doc(db, "products", item.id), {
            ...item,
            sortOrder: index,
          });
        });
        await batch.commit();
      },
      async createOrder({
        recipient,
        phone = "",
        email = "",
        deliveryAddress,
        destinationName,
        shippingFee = 0,
        paymentMethod = "Bank transfer · Moniepoint MFB",
        paymentStatus = "proof_submitted",
        paymentProofFile = null,
        paymentProofUrl = "",
        bankAccountName = "",
        bankAccountNumber = "",
        bankName = "",
        items = [],
        discount = 0,
      }) {
        const now = new Date();
        const { date, time } = formatNowParts();
        const id = `ORD-${Date.now().toString().slice(-6)}`;
        const trackingNumber = `EAUPH-${Date.now().toString().slice(-7)}`;
        const { deliveryDays, estimatedArrival } =
          estimateDelivery(destinationName);
        const cleanAddress = (deliveryAddress || destinationName || "").trim();
        const cleanDestination = destinationName || cleanAddress;
        const cleanEmail = email.trim().toLowerCase();

        let proofImage = String(paymentProofUrl || "").trim();
        if (paymentProofFile) {
          proofImage = await paymentProofToFirestoreImage(paymentProofFile);
        }

        if (proofImage) {
          await setDoc(doc(db, "paymentProofs", id), {
            orderId: id,
            imageData: proofImage,
            contentType: "image/jpeg",
            createdAt: now.toISOString(),
            createdAtMs: now.getTime(),
            email: cleanEmail,
            recipient: (recipient || "Customer").trim(),
          });
        }

        const order = {
          id,
          email: cleanEmail,
          status: "Processing",
          statusMessage: ORDER_STATUS_CONFIG.Processing.message,
          origin: "Oshodi, Lagos",
          destination: cleanDestination,
          progress: ORDER_STATUS_CONFIG.Processing.progress,
          estimatedArrival,
          deliveryDays,
          createdAt: now.toISOString().slice(0, 10),
          createdAtMs: now.getTime(),
          paymentMethod,
          paymentStatus,
          hasPaymentProof: Boolean(proofImage),
          paymentProofId: proofImage ? id : "",
          bankAccountName: String(bankAccountName || "").trim(),
          bankAccountNumber: String(bankAccountNumber || "").trim(),
          bankName: String(bankName || "").trim(),
          timeline: [
            {
              date,
              time,
              title: proofImage
                ? "Payment proof submitted · order placed"
                : "Order placed",
              location: cleanAddress || cleanDestination,
            },
          ],
          shipment: {
            carrier: "Eauphoria Nigeria",
            carrierAddress: "Eauphoria Registration and Training office",
            recipient: (recipient || "Customer").trim(),
            phone: phone.trim(),
            email: cleanEmail,
            trackingNumber,
            deliveryAddress: cleanAddress || cleanDestination,
          },
          items: items.map((item) => ({
            id: item.id,
            name: item.name,
            notes: item.category || item.notes || "",
            price: Number(item.price) || 0,
            quantity: Number(item.quantity) || 1,
            image: item.image || "",
            href: item.id ? `/product/${item.id}` : "/shop",
          })),
          shippingFee: Number(shippingFee) || 0,
          discount: Number(discount) || 0,
        };

        await setDoc(doc(db, "orders", id), order);
        return order;
      },
      async updateOrderStatus(id, nextStatus) {
        const config = ORDER_STATUS_CONFIG[nextStatus];
        if (!config) return;
        const order = ordersRef.current.find((o) => o.id === id);
        if (!order) return;
        const { date, time } = formatNowParts();
        const nextTimeline = [
          {
            date,
            time,
            title: `Status updated to ${nextStatus}`,
            location:
              nextStatus === "Delivered" ? order.destination : order.origin,
          },
          ...(order.timeline || []),
        ];
        await updateDoc(doc(db, "orders", id), {
          status: nextStatus,
          statusMessage: config.message,
          progress: config.progress,
          deliveryDays:
            nextStatus === "Delivered" || nextStatus === "Cancelled"
              ? 0
              : order.deliveryDays,
          timeline: nextTimeline,
        });
      },
      async addOrderTimelineEvent(id, title, location) {
        if (!title.trim()) return;
        const order = ordersRef.current.find((o) => o.id === id);
        if (!order) return;
        const { date, time } = formatNowParts();
        const nextTimeline = [
          {
            date,
            time,
            title: title.trim(),
            location: location.trim() || order.origin,
          },
          ...(order.timeline || []),
        ];
        await updateDoc(doc(db, "orders", id), {
          timeline: nextTimeline,
        });
      },
      async deleteOrder(id) {
        await deleteDoc(doc(db, "orders", id));
      },
      async updateShippingFee(name, fee) {
        const numericFee = Math.max(0, Number(fee) || 0);
        const updated = shippingRef.current.map((dest) =>
          dest.name === name ? { ...dest, fee: numericFee } : dest,
        );
        setShippingDestinations(updated);
        await setDoc(
          doc(db, "settings", "shipping"),
          { destinations: updated },
          { merge: true },
        );
      },
      async resetShippingFees() {
        setShippingDestinations(DEFAULT_SHIPPING_DESTINATIONS);
        await setDoc(doc(db, "settings", "shipping"), {
          destinations: DEFAULT_SHIPPING_DESTINATIONS,
        });
      },
      async addCollection(collectionItem) {
        const cleanName = collectionItem.name.trim();
        const baseId = slugify(cleanName) || `collection-${Date.now()}`;
        const paragraphs = Array.isArray(collectionItem.description)
          ? collectionItem.description.filter((p) => p.trim())
          : String(collectionItem.description || "")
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

        const idExists = collectionsRef.current.some(
          (item) => item.id === baseId,
        );
        const id = idExists
          ? `${baseId}-${Date.now().toString().slice(-4)}`
          : baseId;

        const newCollection = {
          id,
          name: cleanName,
          description: paragraphs.length
            ? paragraphs
            : [`Discover ${cleanName} by Eauphoria Scents.`],
          price: Number(collectionItem.price) || 12000,
          image:
            collectionItem.image?.trim() ||
            "/assets/Stronger With You Absolutely For Men by Emporio Armani 1.png",
          theme: {
            background: collectionItem.theme?.background || "#f4e5dc",
            accent: collectionItem.theme?.accent || "#a75e3d",
            ink: collectionItem.theme?.ink || "#492d25",
          },
          post: {
            handle: "Eauphoria",
            date: postDate,
            title: `${cleanName} Scents`,
            caption:
              collectionItem.caption?.trim() ||
              paragraphs[0] ||
              `Discover ${cleanName} by Eauphoria Scents.`,
            postedOn,
          },
          createdAtMs: now.getTime(),
        };

        await setDoc(doc(db, "collections", id), newCollection);
        return newCollection;
      },
      async updateCollection(id, updates) {
        const item = collectionsRef.current.find((c) => c.id === id);
        if (!item) return;
        const cleanName = (updates.name ?? item.name).trim();
        const paragraphs = Array.isArray(updates.description)
          ? updates.description.filter((p) => p.trim())
          : typeof updates.description === "string"
            ? updates.description
                .split(/\n+/)
                .map((p) => p.trim())
                .filter(Boolean)
            : item.description;
        const next = {
          ...item,
          name: cleanName,
          description: paragraphs.length ? paragraphs : item.description,
          price: Number(updates.price ?? item.price) || 0,
          image: updates.image?.trim() || item.image,
          theme: {
            background: updates.theme?.background || item.theme.background,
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
        await setDoc(doc(db, "collections", id), next, { merge: true });
      },
      async deleteCollection(id) {
        await deleteDoc(doc(db, "collections", id));
      },
      async addReview(review) {
        const cleanName = review.name.trim();
        const baseId = slugify(cleanName) || `review-${Date.now()}`;
        const idExists = reviewsRef.current.some((item) => item.id === baseId);
        const id = idExists
          ? `${baseId}-${Date.now().toString().slice(-4)}`
          : baseId;
        const nextTheme =
          review.theme ||
          DEFAULT_REVIEW_THEMES[
            reviewsRef.current.length % DEFAULT_REVIEW_THEMES.length
          ];
        const newReview = {
          id,
          name: cleanName,
          avatar: "",
          screenshot: String(review.screenshot || "").trim(),
          rating: Math.min(5, Math.max(1, Number(review.rating) || 5)),
          text: review.text.trim(),
          theme: {
            background:
              nextTheme.background || DEFAULT_REVIEW_THEMES[0].background,
            accent: nextTheme.accent || DEFAULT_REVIEW_THEMES[0].accent,
            ink: nextTheme.ink || DEFAULT_REVIEW_THEMES[0].ink,
          },
          createdAtMs: Date.now(),
        };
        await setDoc(doc(db, "reviews", id), newReview);
        return newReview;
      },
      async updateReview(id, updates) {
        const current = reviewsRef.current.find((item) => item.id === id);
        if (!current) return;
        const next = {
          ...current,
          name: (updates.name ?? current.name).trim(),
          avatar: "",
          screenshot:
            updates.screenshot !== undefined
              ? String(updates.screenshot || "").trim()
              : current.screenshot || "",
          rating: Math.min(
            5,
            Math.max(1, Number(updates.rating ?? current.rating) || 5),
          ),
          text: (updates.text ?? current.text).trim(),
          theme: updates.theme
            ? {
                background:
                  updates.theme.background || current.theme.background,
                accent: updates.theme.accent || current.theme.accent,
                ink: updates.theme.ink || current.theme.ink,
              }
            : current.theme,
        };
        await setDoc(doc(db, "reviews", id), next, { merge: true });
      },
      async deleteReview(id) {
        await deleteDoc(doc(db, "reviews", id));
      },
      async addGuideVideo(videoItem) {
        const cleanTitle = String(videoItem.title || "").trim();
        if (!cleanTitle) throw new Error("Video title is required");

        const platform = String(videoItem.platform || "file").trim() || "file";
        const videoId = String(videoItem.videoId || "").trim();
        const socialUrl = String(videoItem.url || "").trim();
        const isSocial = platform === "tiktok" || platform === "instagram";

        if (isSocial) {
          if (!videoId || !socialUrl) {
            throw new Error("Paste a valid TikTok or Instagram video link");
          }
        } else if (!videoItem.file && !videoItem.src) {
          throw new Error("Upload a video file or paste a social video link");
        }

        const baseId = slugify(cleanTitle) || `guide-video-${Date.now()}`;
        const idExists = guideVideosRef.current.some(
          (item) => item.id === baseId,
        );
        const id = idExists
          ? `${baseId}-${Date.now().toString().slice(-4)}`
          : baseId;

        let src = (videoItem.src || "").trim();
        let storagePath = videoItem.storagePath || "";
        if (!isSocial && videoItem.file) {
          const uploaded = await uploadGuideVideoFile(videoItem.file, id);
          src = uploaded.url;
          storagePath = uploaded.path;
        }

        const sortOrder =
          typeof videoItem.sortOrder === "number"
            ? videoItem.sortOrder
            : guideVideosRef.current.length;

        const newVideo = {
          id,
          title: cleanTitle,
          description: String(videoItem.description || "").trim(),
          platform: isSocial ? platform : "file",
          src: isSocial ? "" : src,
          storagePath: isSocial ? "" : storagePath,
          thumbnail: String(videoItem.thumbnail || "").trim(),
          duration: String(videoItem.duration || "").trim() || "0:00",
          url: isSocial ? socialUrl : "",
          videoId: isSocial ? videoId : "",
          sortOrder,
          createdAtMs: Date.now(),
        };

        await setDoc(doc(db, "guideVideos", id), newVideo);
        return newVideo;
      },
      async updateGuideVideo(id, updates) {
        const current = guideVideosRef.current.find((item) => item.id === id);
        if (!current) return;

        const platform = String(
          updates.platform ?? current.platform ?? "file",
        ).trim() || "file";
        const isSocial = platform === "tiktok" || platform === "instagram";
        const videoId =
          updates.videoId !== undefined
            ? String(updates.videoId || "").trim()
            : current.videoId || "";
        const socialUrl =
          updates.url !== undefined
            ? String(updates.url || "").trim()
            : current.url || "";

        let src = current.src || "";
        let storagePath = current.storagePath || "";
        if (!isSocial && updates.file) {
          const uploaded = await uploadGuideVideoFile(updates.file, id);
          if (storagePath && storagePath !== uploaded.path) {
            await deleteGuideVideoFile(storagePath);
          }
          src = uploaded.url;
          storagePath = uploaded.path;
        } else if (!isSocial && updates.src !== undefined) {
          src = String(updates.src || "").trim();
        }

        if (isSocial && (!videoId || !socialUrl)) {
          throw new Error("Paste a valid TikTok or Instagram video link");
        }

        const next = {
          ...current,
          title: String(updates.title ?? current.title).trim() || current.title,
          description:
            updates.description !== undefined
              ? String(updates.description || "").trim()
              : current.description || "",
          platform: isSocial ? platform : "file",
          src: isSocial ? "" : src,
          storagePath: isSocial ? "" : storagePath,
          thumbnail:
            updates.thumbnail !== undefined
              ? String(updates.thumbnail || "").trim()
              : current.thumbnail || "",
          duration:
            updates.duration !== undefined
              ? String(updates.duration || "").trim() || current.duration
              : current.duration || "0:00",
          url: isSocial ? socialUrl : "",
          videoId: isSocial ? videoId : "",
          sortOrder:
            typeof updates.sortOrder === "number"
              ? updates.sortOrder
              : current.sortOrder,
        };

        await setDoc(doc(db, "guideVideos", id), next, { merge: true });
      },
      async deleteGuideVideo(id) {
        const current = guideVideosRef.current.find((item) => item.id === id);
        if (current?.storagePath) {
          await deleteGuideVideoFile(current.storagePath);
        }
        await deleteDoc(doc(db, "guideVideos", id));
      },
      async updatePromoBanner(updates) {
        const current = promoBannerRef.current || DEFAULT_PROMO_BANNER;
        const next = {
          tagline:
            String(updates.tagline ?? current.tagline).trim() ||
            DEFAULT_PROMO_BANNER.tagline,
          taglineBg:
            String(updates.taglineBg ?? current.taglineBg).trim() ||
            DEFAULT_PROMO_BANNER.taglineBg,
          taglineText:
            String(updates.taglineText ?? current.taglineText).trim() ||
            DEFAULT_PROMO_BANNER.taglineText,
          heading:
            String(updates.heading ?? current.heading).trim() ||
            DEFAULT_PROMO_BANNER.heading,
          description:
            String(updates.description ?? current.description).trim() ||
            DEFAULT_PROMO_BANNER.description,
          ctaLabel:
            String(updates.ctaLabel ?? current.ctaLabel).trim() ||
            DEFAULT_PROMO_BANNER.ctaLabel,
          ctaHref:
            String(updates.ctaHref ?? current.ctaHref).trim() ||
            DEFAULT_PROMO_BANNER.ctaHref,
          bottleImage:
            String(updates.bottleImage ?? current.bottleImage).trim() ||
            DEFAULT_PROMO_BANNER.bottleImage,
          backgroundImage:
            String(updates.backgroundImage ?? current.backgroundImage).trim() ||
            DEFAULT_PROMO_BANNER.backgroundImage,
          bottleAlt:
            String(updates.bottleAlt ?? current.bottleAlt).trim() ||
            DEFAULT_PROMO_BANNER.bottleAlt,
        };
        await setDoc(doc(db, "settings", "promoBanner"), next, { merge: true });
        writePromoBannerCache(next);
        return next;
      },
      async resetPromoBanner() {
        const next = {
          ...DEFAULT_PROMO_BANNER,
          bottleImage: "",
          backgroundImage: "",
        };
        await setDoc(doc(db, "settings", "promoBanner"), next);
        writePromoBannerCache(next);
        return next;
      },
      async updateContact(updates) {
        const current = contactRef.current || DEFAULT_CONTACT;
        const next = normalizeContact({ ...current, ...updates });
        await setDoc(doc(db, "settings", "contact"), next, { merge: true });
        return next;
      },
      async resetContact() {
        await setDoc(doc(db, "settings", "contact"), DEFAULT_CONTACT);
        return DEFAULT_CONTACT;
      },
      async submitContactInquiry(inquiry) {
        const name = String(inquiry.name || "").trim();
        const email = String(inquiry.email || "").trim().toLowerCase();
        const message = String(inquiry.message || "").trim();
        const inquiryType = String(inquiry.inquiryType || "").trim();
        if (!name || !email || !message || !inquiryType) {
          throw new Error("Name, email, topic, and message are required");
        }
        const id = `inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const now = Date.now();
        const newInquiry = {
          id,
          name,
          email,
          phone: String(inquiry.phone || "").trim(),
          inquiryType,
          scentProfile: String(inquiry.scentProfile || "").trim(),
          productOrOrder: String(inquiry.productOrOrder || "").trim(),
          message,
          read: false,
          createdAtMs: now,
          createdAt: new Date(now).toISOString(),
        };
        await setDoc(doc(db, "contactInquiries", id), newInquiry);
        return newInquiry;
      },
      async markContactInquiryRead(id, read = true) {
        await setDoc(
          doc(db, "contactInquiries", id),
          { read: Boolean(read) },
          { merge: true },
        );
      },
      async deleteContactInquiry(id) {
        await deleteDoc(doc(db, "contactInquiries", id));
      },
    }),
    [
      products,
      orders,
      shippingDestinations,
      collections,
      reviews,
      guideVideos,
      guideVideosReady,
      promoBanner,
      promoBannerReady,
      contact,
      contactInquiries,
      paymentProofs,
      monthlyVisitors,
      loading,
      syncError,
    ],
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
