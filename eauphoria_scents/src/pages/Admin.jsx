import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Film,
  Image as ImageIcon,
  LayoutGrid,
  Mail,
  Menu,
  Package,
  Pencil,
  Phone,
  PieChart,
  Plus,
  RotateCcw,
  Settings,
  ShoppingCart,
  Sparkles,
  Star,
  Tag,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  X,
} from "lucide-react";
import { Link } from "react-router";
import { doc, getDoc } from "firebase/firestore";
import {
  AnimatePresence,
  motion as Motion,
  useReducedMotion,
} from "motion/react";
import { shopCategories, shopStatuses } from "../data/shop";
import {
  DEFAULT_PROMO_BANNER,
  DEFAULT_REVIEW_THEMES,
  ORDER_STATUSES,
  useStore,
} from "../context/StoreContext";
import { db } from "../lib/firebase";
import {
  fetchSocialThumbnail,
  resolveSocialVideoUrl,
} from "../lib/socialVideo";
import CustomSelect from "../shared/CustomSelect";

const formatNaira = (amount = 0) =>
  `₦${Number(amount || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;

const formatOrderDate = (iso = "") => {
  if (!iso) return "13 Dec 2026";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const orderTotal = (order) => {
  const subtotal = (order.items || []).reduce(
    (sum, item) => sum + item.price * (item.quantity ?? 1),
    0,
  );
  return subtotal + (order.shippingFee || 0) - (order.discount || 0);
};

const getInitials = (name = "EA") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

const ORDER_TABS = [
  { id: "all", label: "All orders" },
  { id: "dispatch", label: "Dispatch" },
  { id: "pending", label: "Pending" },
  { id: "completed", label: "Completed" },
];

const matchesOrderTab = (order, tabId) => {
  if (tabId === "all") return true;
  if (tabId === "dispatch")
    return order.status === "In Transit" || order.status === "Packed";
  if (tabId === "pending") return order.status === "Processing";
  if (tabId === "completed") return order.status === "Delivered";
  return true;
};

const getStatusDisplay = (status) => {
  if (status === "In Transit" || status === "Packed") {
    return {
      label: "Dispatch",
      dot: "bg-emerald-500",
      text: "text-emerald-600",
      activeDot: "bg-[#E0B790]",
      activeText: "text-[#E0B790]",
    };
  }
  if (status === "Delivered") {
    return {
      label: "Completed",
      dot: "bg-slate-400",
      text: "text-slate-500",
      activeDot: "bg-white/80",
      activeText: "text-white/90",
    };
  }
  if (status === "Cancelled") {
    return {
      label: "Cancelled",
      dot: "bg-red-500",
      text: "text-red-500",
      activeDot: "bg-red-300",
      activeText: "text-red-200",
    };
  }
  return {
    label: "Pending",
    dot: "bg-amber-500",
    text: "text-amber-600",
    activeDot: "bg-amber-300",
    activeText: "text-amber-200",
  };
};

const ASSET_PRESETS = [
  { label: "Oil Perfume", src: "/assets/img/oilperfumes.webp" },
  { label: "Home Diffuser", src: "/assets/img/diffuser.png" },
  { label: "Ajmal Oud", src: "/assets/Ajmal Oud of Dubai Perfume for Men 1.png" },
  { label: "Brinale Sal Vivo", src: "/assets/BRINALE SAL VIVO 1.png" },
  { label: "Dior Homme", src: "/assets/Dior.png" },
  {
    label: "Roja Danger",
    src: "/assets/Roja Parfums Danger, Pour Homme 1.png",
  },
];

const PRODUCT_CATEGORIES = shopCategories.filter((c) => c !== "All products");
const PRODUCT_STATUS_TAGS = shopStatuses.filter((s) => s !== "All");

const inputClass =
  "mt-1.5 w-full rounded-xl border border-[#06503A]/15 bg-[#F9F6ED]/70 px-3.5 py-2.5 font-sans text-sm text-[#06503A] placeholder:text-[#06503A]/40 focus:border-[#06503A] focus:bg-white focus:outline-none";

const emptyProductForm = {
  name: "",
  category: PRODUCT_CATEGORIES[0],
  price: "12000",
  image: "/assets/img/oilperfumes.webp",
  status: ["Popular"],
  description: "",
};

function ProductModal({ initialProduct, onClose, onSave }) {
  const [form, setForm] = useState(() =>
    initialProduct
      ? {
          name: initialProduct.name,
          category: initialProduct.category,
          price: String(initialProduct.price),
          image: initialProduct.image,
          status: initialProduct.status || [],
          description: initialProduct.description || "",
        }
      : emptyProductForm,
  );

  const [imageName, setImageName] = useState("");

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      if (compressed) {
        setForm((current) => ({ ...current, image: compressed }));
        setImageName(file.name);
      }
    } catch {
      // Ignore unreadable files
    }
  };

  const toggleStatusTag = (tag) => {
    setForm((current) => ({
      ...current,
      status: current.status.includes(tag)
        ? current.status.filter((t) => t !== tag)
        : [...current.status, tag],
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    onSave({
      ...form,
      price: Number(form.price) || 0,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06503A]/35 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#06503A]/15 bg-white p-6 text-[#06503A] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#06503A]/10 pb-4">
          <div>
            <p className="font-sans text-[10px] uppercase tracking-[0.28em] text-[#06503A]/60">
              Product Catalog
            </p>
            <h2
              id="product-modal-title"
              className="mt-1 font-serif text-2xl font-normal text-[#06503A]"
            >
              {initialProduct ? "Edit fragrance" : "Add new fragrance"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="grid size-8 place-items-center rounded-full text-[#06503A]/60 transition hover:bg-[#F9F6ED] hover:text-[#06503A]"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block font-sans text-xs text-[#06503A]/80">
              Product name <span className="text-[#b87b48]">*</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Velvet Amber Oud"
                className={inputClass}
              />
            </label>

            <div className="block font-sans text-xs text-[#06503A]/80">
              <span>Category</span>
              <CustomSelect
                ariaLabel="Product category"
                value={form.category}
                options={PRODUCT_CATEGORIES}
                onChange={(nextCategory) =>
                  setForm({ ...form, category: nextCategory })
                }
                className="mt-1.5"
                buttonClassName="text-sm font-normal"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block font-sans text-xs text-[#06503A]/80">
              Price (NGN) <span className="text-[#b87b48]">*</span>
              <input
                type="number"
                min="0"
                step="100"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className={inputClass}
              />
            </label>

            <div className="block font-sans text-xs text-[#06503A]/80">
              <span>Product image</span>
              <div className="mt-1.5 flex items-center gap-2.5">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#06503A]/20 bg-[#F9F6ED]/70 px-4 py-2.5 font-sans text-xs font-semibold text-[#06503A] transition hover:bg-[#06503A] hover:text-white">
                  <Upload className="size-3.5" />
                  Upload image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
                <span className="truncate font-sans text-[11px] text-[#06503A]/55">
                  {imageName || "PNG, JPG, WebP"}
                </span>
              </div>
            </div>
          </div>

          <div>
            <p className="font-sans text-xs text-[#06503A]/65">
              Quick image presets
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {form.image && (
                <img
                  src={form.image}
                  alt="Preview"
                  className="size-11 rounded-xl border border-[#06503A]/15 bg-[#F9F6ED] object-cover"
                />
              )}
              {ASSET_PRESETS.map((preset) => (
                <button
                  key={preset.src}
                  type="button"
                  onClick={() => setForm({ ...form, image: preset.src })}
                  className={`rounded-full border px-3 py-1 font-sans text-[11px] transition ${
                    form.image === preset.src
                      ? "border-[#06503A] bg-[#06503A] text-white"
                      : "border-[#06503A]/15 bg-[#F9F6ED] text-[#06503A]/80 hover:border-[#06503A]/40"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-sans text-xs text-[#06503A]/80">Status tags</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRODUCT_STATUS_TAGS.map((tag) => {
                const active = form.status.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleStatusTag(tag)}
                    className={`rounded-full border px-3 py-1 font-sans text-xs transition ${
                      active
                        ? "border-[#06503A] bg-[#06503A] text-white"
                        : "border-[#06503A]/15 bg-[#F9F6ED] text-[#06503A]/80 hover:border-[#06503A]/40"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block font-sans text-xs text-[#06503A]/80">
            Description
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Short scent profile and impression..."
              className={inputClass}
            />
          </label>

          <div className="flex items-center justify-end gap-3 border-t border-[#06503A]/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#06503A]/20 px-5 py-2.5 font-sans text-xs font-medium text-[#06503A] transition hover:bg-[#F9F6ED]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#06503A] px-6 py-2.5 font-sans text-xs font-semibold text-white transition hover:opacity-90"
            >
              {initialProduct ? "Save changes" : "Add product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const COLLECTION_COLOR_PRESETS = [
  { label: "Peach", background: "#f4e5dc", accent: "#a75e3d", ink: "#492d25" },
  { label: "Oud Sand", background: "#e8e3d6", accent: "#75633d", ink: "#352f25" },
  { label: "Ice Blue", background: "#e3edf0", accent: "#527f91", ink: "#243d49" },
  { label: "Sage", background: "#e5eee3", accent: "#64834f", ink: "#30432b" },
  { label: "Blush", background: "#f3e4ea", accent: "#9e4d6c", ink: "#462332" },
  { label: "Lavender", background: "#ebe6f4", accent: "#6b5496", ink: "#312646" },
];

function compressImageFile(
  file,
  maxDimension = 900,
  quality = 0.82,
  { mimeType = "image/jpeg" } = {},
) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        // Keep alpha for PNG bottle cutouts; JPEG would fill a solid background.
        if (mimeType === "image/png") {
          ctx.clearRect(0, 0, width, height);
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(
            mimeType === "image/png"
              ? canvas.toDataURL("image/png")
              : canvas.toDataURL("image/jpeg", quality),
          );
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function CollectionModal({ initialCollection, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    name: initialCollection?.name || "",
    description: Array.isArray(initialCollection?.description)
      ? initialCollection.description.join("\n\n")
      : initialCollection?.description || "",
    price: initialCollection?.price ?? 12000,
    image:
      initialCollection?.image ||
      "/assets/Stronger With You Absolutely For Men by Emporio Armani 1.png",
    caption: initialCollection?.post?.caption || "",
    background: initialCollection?.theme?.background || "#f4e5dc",
    accent: initialCollection?.theme?.accent || "#a75e3d",
    ink: initialCollection?.theme?.ink || "#492d25",
  }));

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      if (compressed) {
        setForm((prev) => ({ ...prev, image: compressed }));
      }
    } catch {
      // Ignore unreadable files
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    onSave({
      name: form.name,
      description: form.description,
      price: form.price,
      image: form.image,
      caption: form.caption,
      theme: {
        background: form.background,
        accent: form.accent,
        ink: form.ink,
      },
    });
  };

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-[#06503A]/20 bg-white px-3.5 py-2.5 font-sans text-sm text-[#06503A] placeholder:text-[#06503A]/40 focus:border-[#06503A] focus:outline-none";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        initialCollection
          ? "Edit collection perfume"
          : "Upload perfume to collections"
      }
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06503A]/35 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[24px] border border-[#06503A]/15 bg-[#F9F6ED] p-6 text-[#06503A] shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-[#06503A]/10 pb-4">
          <div>
            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-[#06503A]/60">
              Homepage Collections
            </p>
            <h2 className="mt-1 font-serif text-2xl font-medium">
              {initialCollection
                ? "Edit collection perfume"
                : "Upload new perfume"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="grid size-9 place-items-center rounded-full border border-[#06503A]/15 text-[#06503A] transition hover:bg-[#06503A]/10"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Live theme preview */}
          <div
            className="flex items-center gap-4 rounded-2xl p-4 transition-colors"
            style={{ backgroundColor: form.background, color: form.ink }}
          >
            <img
              src={form.image}
              alt={form.name || "Collection preview"}
              className="size-16 shrink-0 rounded-xl bg-white/60 object-cover shadow-sm"
            />
            <div className="min-w-0 flex-1">
              <p
                className="font-script text-lg leading-none"
                style={{ color: form.accent }}
              >
                Collections
              </p>
              <p className="mt-1 truncate font-serif text-xl font-bold uppercase">
                {form.name.trim() || "PERFUME NAME"}
              </p>
              <p className="mt-0.5 line-clamp-2 font-serif text-xs opacity-80">
                {form.description.trim() ||
                  "Your collection description appears here on the homepage."}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block font-sans text-xs text-[#06503A]/80">
              Perfume name <span className="text-[#b87b48]">*</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Peche"
                className={inputClass}
              />
            </label>

            <label className="block font-sans text-xs text-[#06503A]/80">
              Price (NGN)
              <input
                type="number"
                min="0"
                step="500"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className={inputClass}
              />
            </label>
          </div>

          {/* Image Upload & URL */}
          <div className="space-y-2.5">
            <p className="font-sans text-xs text-[#06503A]/80">Perfume image</p>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#06503A]/20 bg-white px-4 py-2.5 font-sans text-xs font-semibold text-[#06503A] transition hover:bg-[#06503A] hover:text-white">
                <Upload className="size-3.5" />
                Upload image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="sr-only"
                />
              </label>
              <input
                type="text"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="Or paste image path / URL"
                className="min-w-[200px] flex-1 rounded-xl border border-[#06503A]/20 bg-white px-3.5 py-2.5 font-sans text-xs text-[#06503A] placeholder:text-[#06503A]/40 focus:border-[#06503A] focus:outline-none"
              />
            </div>
          </div>

          {/* Theme Colour Controls */}
          <div className="space-y-3 rounded-2xl border border-[#06503A]/15 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-sans text-xs font-semibold text-[#06503A]">
                Section Colours
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {COLLECTION_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    title={preset.label}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        background: preset.background,
                        accent: preset.accent,
                        ink: preset.ink,
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-2 py-0.5 text-[10px] font-medium text-neutral-600 transition hover:border-[#06503A]"
                  >
                    <span
                      className="size-2.5 rounded-full border border-black/10"
                      style={{ backgroundColor: preset.background }}
                    />
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { key: "background", label: "Background" },
                { key: "accent", label: "Accent" },
                { key: "ink", label: "Text colour" },
              ].map(({ key, label }) => (
                <label
                  key={key}
                  className="block font-sans text-[11px] text-[#06503A]/75"
                >
                  {label}
                  <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-[#06503A]/15 bg-[#F9F6ED]/50 px-2.5 py-1.5">
                    <input
                      type="color"
                      value={form[key]}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                      className="size-6 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <input
                      type="text"
                      value={form[key]}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                      className="w-full bg-transparent font-mono text-xs text-[#06503A] focus:outline-none"
                    />
                  </div>
                </label>
              ))}
            </div>
          </div>

          <label className="block font-sans text-xs text-[#06503A]/80">
            Information (shown next to the card above Add to cart — separate
            paragraphs with a blank line)
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="e.g. Fraiche is the first clean breath of morning..."
              className={inputClass}
            />
          </label>

          <label className="block font-sans text-xs text-[#06503A]/80">
            Description (shown on the photo card under &ldquo;
            {form.name.trim() || "Perfume"} Scents&rdquo;)
            <textarea
              rows={2}
              value={form.caption}
              onChange={(e) => setForm({ ...form, caption: e.target.value })}
              placeholder="e.g. Citrus, green leaves and a clean musk finish. A fresh start in a bottle."
              className={inputClass}
            />
          </label>

          <div className="flex items-center justify-end gap-3 border-t border-[#06503A]/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#06503A]/20 px-5 py-2.5 font-sans text-xs text-[#06503A] transition hover:bg-[#06503A]/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#06503A] px-6 py-2.5 font-sans text-xs font-semibold text-white transition hover:opacity-90"
            >
              {initialCollection ? "Save changes" : "Add to collections"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

async function compressReviewProof(file) {
  if (!file) throw new Error("Choose a proof photo.");
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("Proof photo must be 8MB or smaller.");
  }
  if (!String(file.type || "").startsWith("image/")) {
    throw new Error("Proof must be an image file.");
  }

  const compressed = await compressImageFile(file, 1200, 0.76);
  if (!compressed) throw new Error("Could not read that image.");
  if (compressed.length > 700_000) {
    const tighter = await compressImageFile(file, 960, 0.62);
    if (!tighter || tighter.length > 700_000) {
      throw new Error(
        "Proof photo is too large after compression. Try a smaller image.",
      );
    }
    return tighter;
  }
  return compressed;
}

function ReviewModal({ initialReview, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    name: initialReview?.name || "",
    rating: initialReview?.rating ?? 5,
    text: initialReview?.text || "",
    screenshot: initialReview?.screenshot || "",
    themeIndex: Math.max(
      0,
      DEFAULT_REVIEW_THEMES.findIndex(
        (t) => t.accent === initialReview?.theme?.accent,
      ),
    ),
  }));
  const [proofName, setProofName] = useState("");
  const [proofError, setProofError] = useState("");

  const handleProofUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setProofError("");
    try {
      const compressed = await compressReviewProof(file);
      setForm((prev) => ({ ...prev, screenshot: compressed }));
      setProofName(file.name);
    } catch (err) {
      setProofError(err?.message || "Could not upload that proof photo.");
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.text.trim()) return;
    const selectedTheme =
      DEFAULT_REVIEW_THEMES[form.themeIndex] || DEFAULT_REVIEW_THEMES[0];
    onSave({
      name: form.name,
      rating: form.rating,
      text: form.text,
      screenshot: form.screenshot,
      theme: {
        background: selectedTheme.background,
        accent: selectedTheme.accent,
        ink: selectedTheme.ink,
      },
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06503A]/35 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#06503A]/15 bg-white p-6 text-[#06503A] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#06503A]/10 pb-4">
          <div>
            <p className="font-sans text-[10px] uppercase tracking-[0.28em] text-[#06503A]/60">
              Client Reviews
            </p>
            <h2
              id="review-modal-title"
              className="mt-1 font-serif text-2xl font-normal text-[#06503A]"
            >
              {initialReview ? "Edit review" : "Add client review"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="grid size-8 place-items-center rounded-full text-[#06503A]/60 transition hover:bg-[#F9F6ED] hover:text-[#06503A]"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block font-sans text-xs text-[#06503A]/80">
              Client name <span className="text-[#b87b48]">*</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Amaka Okafor"
                className={inputClass}
              />
            </label>

            <div className="block font-sans text-xs text-[#06503A]/80">
              <span>Rating</span>
              <div className="mt-2.5 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    onClick={() => setForm({ ...form, rating: star })}
                    className="transition hover:scale-110"
                  >
                    <Star
                      className={`size-5 ${
                        star <= form.rating
                          ? "fill-[#b87b48] text-[#b87b48]"
                          : "text-[#06503A]/20"
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-1.5 font-sans text-xs text-[#06503A]/60">
                  {form.rating}/5
                </span>
              </div>
            </div>
          </div>

          <div className="block font-sans text-xs text-[#06503A]/80">
            <span>Proof photo</span>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              {form.screenshot ? (
                <img
                  src={form.screenshot}
                  alt="Proof photo preview"
                  className="h-16 w-12 rounded-lg border border-[#06503A]/15 object-cover object-top"
                />
              ) : (
                <span className="grid h-16 w-12 place-items-center rounded-lg bg-[#F9F6ED] text-[10px] text-[#06503A]/50">
                  Photo
                </span>
              )}
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#06503A]/20 bg-[#F9F6ED]/70 px-4 py-2 font-sans text-xs font-semibold text-[#06503A] transition hover:bg-[#06503A] hover:text-white">
                <Upload className="size-3.5" />
                {form.screenshot ? "Replace proof photo" : "Upload proof photo"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProofUpload}
                  className="sr-only"
                />
              </label>
              {form.screenshot && (
                <button
                  type="button"
                  onClick={() => {
                    setForm((prev) => ({ ...prev, screenshot: "" }));
                    setProofName("");
                    setProofError("");
                  }}
                  className="text-xs text-red-600 hover:underline"
                >
                  Remove
                </button>
              )}
              {proofName && (
                <span className="truncate text-[11px] text-[#06503A]/55">
                  {proofName}
                </span>
              )}
            </div>
            {proofError && (
              <p className="mt-2 text-[11px] text-red-600">{proofError}</p>
            )}
          </div>

          <div>
            <p className="font-sans text-xs text-[#06503A]/80">Card theme</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DEFAULT_REVIEW_THEMES.map((preset, idx) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setForm({ ...form, themeIndex: idx })}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-sans text-xs transition ${
                    form.themeIndex === idx
                      ? "border-[#06503A] bg-[#06503A] text-white"
                      : "border-[#06503A]/15 bg-[#F9F6ED] text-[#06503A]/80 hover:border-[#06503A]/40"
                  }`}
                >
                  <span
                    className="size-2.5 rounded-full border border-black/15"
                    style={{ backgroundColor: preset.accent }}
                  />
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block font-sans text-xs text-[#06503A]/80">
            Review text <span className="text-[#b87b48]">*</span>
            <textarea
              rows={4}
              required
              value={form.text}
              onChange={(e) => setForm({ ...form, text: e.target.value })}
              placeholder="Write what the client said about Eauphoria Scents..."
              className={inputClass}
            />
          </label>

          <div className="flex items-center justify-end gap-3 border-t border-[#06503A]/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#06503A]/20 px-5 py-2.5 font-sans text-xs font-medium text-[#06503A] transition hover:bg-[#F9F6ED]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#06503A] px-6 py-2.5 font-sans text-xs font-semibold text-white transition hover:opacity-90"
            >
              {initialReview ? "Save changes" : "Add review"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function readVideoDuration(file) {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      const total = Math.max(0, Math.round(video.duration || 0));
      URL.revokeObjectURL(objectUrl);
      const minutes = Math.floor(total / 60);
      const seconds = String(total % 60).padStart(2, "0");
      resolve(`${minutes}:${seconds}`);
    };
    video.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve("");
    };
    video.src = objectUrl;
  });
}

function GuideVideoModal({ initialVideo, onClose, onSave }) {
  const initialIsSocial =
    initialVideo?.platform === "tiktok" ||
    initialVideo?.platform === "instagram";
  const [sourceMode, setSourceMode] = useState(() =>
    initialIsSocial ? "link" : "file",
  );
  const [form, setForm] = useState(() => ({
    title: initialVideo?.title || "",
    description: initialVideo?.description || "",
    duration: initialVideo?.duration || "",
    thumbnail: initialVideo?.thumbnail || "",
    src: initialVideo?.src || "",
    platform: initialVideo?.platform || "file",
    videoId: initialVideo?.videoId || "",
    url: initialVideo?.url || "",
  }));
  const [linkInput, setLinkInput] = useState(() => initialVideo?.url || "");
  const [linkStatus, setLinkStatus] = useState("");
  const [resolvingLink, setResolvingLink] = useState(false);
  const [videoFile, setVideoFile] = useState(null);
  const [videoFileName, setVideoFileName] = useState("");
  const [thumbName, setThumbName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleVideoPick = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      setError("Please choose a video file (mp4, webm, mov).");
      return;
    }
    if (file.size > 80 * 1024 * 1024) {
      setError("Video must be 80MB or smaller.");
      return;
    }
    setError("");
    setVideoFile(file);
    setVideoFileName(file.name);
    const duration = await readVideoDuration(file);
    if (duration) {
      setForm((current) => ({ ...current, duration }));
    }
  };

  const handleThumbUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 720, 0.82);
      if (compressed) {
        setForm((current) => ({ ...current, thumbnail: compressed }));
        setThumbName(file.name);
      }
    } catch {
      setError("Could not read that thumbnail image.");
    }
  };

  const handleResolveLink = async (raw) => {
    const value = String(raw ?? linkInput).trim();
    setLinkInput(value);
    if (!value) {
      setForm((current) => ({
        ...current,
        platform: "file",
        videoId: "",
        url: "",
      }));
      setLinkStatus("");
      return;
    }

    setError("");
    setResolvingLink(true);
    setLinkStatus("Reading link…");

    try {
      const parsed = await resolveSocialVideoUrl(value);
      if (!parsed || parsed.error || !parsed.videoId) {
        setError(parsed?.error || "Could not read that video link.");
        setLinkStatus("");
        setForm((current) => ({
          ...current,
          platform: "file",
          videoId: "",
          url: "",
        }));
        return;
      }

      setLinkStatus(
        `Detected ${parsed.platform === "tiktok" ? "TikTok" : "Instagram"} video…`,
      );
      setForm((current) => ({
        ...current,
        platform: parsed.platform,
        videoId: parsed.videoId,
        url: parsed.url,
        thumbnail: current.thumbnail || parsed.thumbnail || "",
      }));

      const thumb =
        parsed.thumbnail || (await fetchSocialThumbnail(parsed));
      if (thumb) {
        setForm((current) => ({
          ...current,
          platform: parsed.platform,
          videoId: parsed.videoId,
          url: parsed.url,
          thumbnail: current.thumbnail || thumb,
        }));
        setLinkStatus("Link ready — thumbnail loaded.");
      } else {
        setLinkStatus(
          "Link ready — upload a cover image if the thumbnail is missing.",
        );
      }
    } catch (err) {
      setError(err?.message || "Could not read that video link.");
      setLinkStatus("");
    } finally {
      setResolvingLink(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("Add a title for this video box.");
      return;
    }

    if (sourceMode === "link") {
      setSaving(true);
      setError("");
      try {
        let platform = form.platform;
        let videoId = form.videoId;
        let url = form.url;
        if (!videoId || !url) {
          const parsed = await resolveSocialVideoUrl(linkInput);
          if (!parsed?.videoId || parsed.error) {
            throw new Error(
              parsed?.error ||
                "Paste a valid TikTok or Instagram video link.",
            );
          }
          platform = parsed.platform;
          videoId = parsed.videoId;
          url = parsed.url;
          if (parsed.thumbnail && !form.thumbnail) {
            setForm((current) => ({
              ...current,
              thumbnail: parsed.thumbnail,
            }));
          }
        }
        await onSave({
          title: form.title.trim(),
          description: form.description.trim(),
          duration: form.duration.trim(),
          thumbnail: form.thumbnail,
          platform,
          videoId,
          url,
        });
      } catch (err) {
        setError(err?.message || "Failed to save guide video");
        setSaving(false);
      }
      return;
    }

    if (!initialVideo && !videoFile) {
      setError("Upload a video file or switch to Paste link.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave({
        title: form.title.trim(),
        description: form.description.trim(),
        duration: form.duration.trim(),
        thumbnail: form.thumbnail,
        src: form.src,
        platform: "file",
        videoId: "",
        url: "",
        file: videoFile || undefined,
      });
    } catch (err) {
      setError(err?.message || "Failed to save guide video");
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06503A]/35 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#06503A]/15 bg-white p-6 text-[#06503A] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-[#06503A]/55">
              Guide page
            </p>
            <h2 className="mt-1 font-serif text-2xl text-[#06503A]">
              {initialVideo ? "Edit guide video" : "Add guide video"}
            </h2>
            <p className="mt-1 text-xs text-[#06503A]/65">
              Paste a TikTok / Instagram link, or upload a file. First video is
              featured on /guide.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-8 place-items-center rounded-full text-[#06503A]/60 hover:bg-[#F9F6ED]"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="flex gap-2 rounded-full bg-[#F9F6ED] p-1">
            <button
              type="button"
              onClick={() => {
                setSourceMode("link");
                setError("");
              }}
              className={`flex-1 rounded-full px-3 py-2 text-[11px] font-semibold transition ${
                sourceMode === "link"
                  ? "bg-[#06503A] text-white"
                  : "text-[#06503A]/70 hover:text-[#06503A]"
              }`}
            >
              Paste link
            </button>
            <button
              type="button"
              onClick={() => {
                setSourceMode("file");
                setError("");
              }}
              className={`flex-1 rounded-full px-3 py-2 text-[11px] font-semibold transition ${
                sourceMode === "file"
                  ? "bg-[#06503A] text-white"
                  : "text-[#06503A]/70 hover:text-[#06503A]"
              }`}
            >
              Upload file
            </button>
          </div>

          <label className="block font-sans text-xs text-[#06503A]/80">
            Title <span className="text-[#b87b48]">*</span>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="How to make your fragrance last all day"
              className={inputClass}
            />
          </label>

          <label className="block font-sans text-xs text-[#06503A]/80">
            Description
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Short line under the featured video (optional)"
              className={inputClass}
            />
          </label>

          {sourceMode === "link" ? (
            <div className="rounded-2xl border border-dashed border-[#06503A]/25 bg-[#F9F6ED]/60 p-4">
              <label className="block font-sans text-xs text-[#06503A]/80">
                TikTok or Instagram link <span className="text-[#b87b48]">*</span>
                <input
                  type="url"
                  value={linkInput}
                  onChange={(e) => setLinkInput(e.target.value)}
                  onBlur={() => handleResolveLink()}
                  placeholder="https://vt.tiktok.com/… or instagram.com/reel/…"
                  className={inputClass}
                />
              </label>
              <p className="mt-1.5 text-[11px] text-[#06503A]/55">
                Short TikTok links (vt / vm) are expanded automatically.
              </p>
              <button
                type="button"
                disabled={resolvingLink || !linkInput.trim()}
                onClick={() => handleResolveLink()}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#06503A]/20 bg-white px-3.5 py-2 text-[11px] font-semibold text-[#06503A] transition hover:bg-[#F9F6ED] disabled:opacity-50"
              >
                {resolvingLink ? "Reading link…" : "Fetch thumbnail"}
              </button>
              {form.platform === "tiktok" || form.platform === "instagram" ? (
                <p className="mt-2 text-[11px] text-[#06503A]/75">
                  {form.platform === "tiktok" ? "TikTok" : "Instagram"} · ID{" "}
                  {form.videoId}
                </p>
              ) : null}
              {linkStatus ? (
                <p className="mt-1 text-[11px] text-[#06503A]/65">{linkStatus}</p>
              ) : null}
              {form.thumbnail ? (
                <img
                  src={form.thumbnail}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="mt-3 aspect-[9/16] max-h-48 w-auto rounded-xl object-cover"
                />
              ) : null}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#06503A]/25 bg-[#F9F6ED]/60 p-4">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-[#06503A] shadow-sm">
                  <Film className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#06503A]">
                    Video file {initialVideo ? "" : "*"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#06503A]/60">
                    MP4 / WebM / MOV · max 80MB. Stored in Supabase Storage.
                  </p>
                  <p className="mt-2 truncate text-[11px] text-[#06503A]/80">
                    {videoFileName ||
                      (form.src
                        ? "Current uploaded video kept"
                        : "No file yet")}
                  </p>
                  <label className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#06503A] px-3.5 py-2 text-[11px] font-semibold text-white transition hover:opacity-90">
                    <Upload className="size-3.5" />
                    {form.src || videoFile ? "Replace video" : "Choose video"}
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={handleVideoPick}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block font-sans text-xs text-[#06503A]/80">
              Duration
              <input
                type="text"
                value={form.duration}
                onChange={(e) =>
                  setForm({ ...form, duration: e.target.value })
                }
                placeholder="0:48"
                className={inputClass}
              />
            </label>
            <div className="block font-sans text-xs text-[#06503A]/80">
              Cover / thumbnail
              <div className="mt-1.5 flex items-center gap-2">
                {form.thumbnail ? (
                  <img
                    src={form.thumbnail}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="size-12 rounded-lg object-cover"
                  />
                ) : (
                  <span className="grid size-12 place-items-center rounded-lg bg-[#F9F6ED] text-[10px] text-[#06503A]/45">
                    None
                  </span>
                )}
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#06503A]/20 px-3 py-2 text-[11px] font-medium text-[#06503A] transition hover:bg-[#F9F6ED]">
                  <Upload className="size-3" />
                  {thumbName || "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleThumbUpload}
                  />
                </label>
              </div>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-[#06503A]/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-full border border-[#06503A]/20 px-5 py-2.5 font-sans text-xs font-medium text-[#06503A] transition hover:bg-[#F9F6ED] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || resolvingLink}
              className="rounded-full bg-[#06503A] px-6 py-2.5 font-sans text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {saving
                ? "Saving…"
                : initialVideo
                  ? "Save changes"
                  : sourceMode === "link"
                    ? "Add to guide"
                    : "Upload to guide"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const ADMIN_SESSION_KEY = "eauphoria-admin-auth";

function AdminLogin({ onSuccess }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const entered = password.trim();
    if (!entered) {
      setError("Enter the admin password.");
      return;
    }

    setChecking(true);
    setError("");
    try {
      const snap = await getDoc(doc(db, "settings", "admin"));
      if (!snap.exists()) {
        setError(
          'No admin password found. In Firebase create settings/admin with a "password" field.',
        );
        return;
      }
      const stored = String(snap.data()?.password || "");
      if (!stored) {
        setError(
          'Admin document is missing the "password" field in Firebase.',
        );
        return;
      }
      if (entered !== stored) {
        setError("Incorrect password.");
        return;
      }
      sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
      onSuccess();
    } catch (err) {
      setError(
        err?.message ||
          "Could not verify password. Check Firestore rules for settings/admin.",
      );
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F9F6ED] px-4 py-10 font-sans text-[#1b2e26]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-[28px] border border-[#06503A]/12 bg-white p-7 shadow-[0_24px_70px_-24px_rgba(6,80,58,0.22)] sm:p-8"
      >
        <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-[#06503A]/55">
          Eauphoria Scents
        </p>
        <h1 className="mt-2 font-serif text-3xl text-[#06503A]">Admin login</h1>
        <p className="mt-2 text-xs leading-relaxed text-neutral-500">
          Enter the admin password saved in Firebase to manage the store.
        </p>

        <label className="mt-6 block font-sans text-xs text-[#06503A]/80">
          Password
          <div className="mt-1.5 flex items-center gap-2">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError("");
              }}
              autoFocus
              autoComplete="current-password"
              disabled={checking}
              className="w-full rounded-xl border border-[#06503A]/15 bg-[#F9F6ED]/70 px-3.5 py-2.5 font-sans text-sm text-[#06503A] placeholder:text-[#06503A]/40 focus:border-[#06503A] focus:bg-white focus:outline-none disabled:opacity-60"
              placeholder="Enter admin password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              disabled={checking}
              className="shrink-0 rounded-xl border border-[#06503A]/15 px-3 py-2.5 text-[11px] font-medium text-[#06503A] transition hover:bg-[#F9F6ED] disabled:opacity-60"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </label>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={checking}
          className="mt-5 w-full rounded-full bg-[#06503A] px-6 py-3 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {checking ? "Checking…" : "Unlock dashboard"}
        </button>

        <Link
          to="/"
          className="mt-4 inline-flex text-xs font-medium text-[#06503A]/70 transition hover:text-[#06503A]"
        >
          ← Back to store
        </Link>
      </form>
    </div>
  );
}

function Admin() {
  const {
    products,
    orders,
    shippingDestinations,
    collections,
    reviews,
    guideVideos,
    promoBanner,
    contactInquiries,
    paymentProofs,
    monthlyVisitors,
    syncError,
    addProduct,
    updateProduct,
    deleteProduct,
    resetProducts,
    updateOrderStatus,
    addOrderTimelineEvent,
    deleteOrder,
    updateShippingFee,
    resetShippingFees,
    addCollection,
    updateCollection,
    deleteCollection,
    addReview,
    updateReview,
    deleteReview,
    addGuideVideo,
    updateGuideVideo,
    deleteGuideVideo,
    updatePromoBanner,
    resetPromoBanner,
    markContactInquiryRead,
    deleteContactInquiry,
  } = useStore();

  const [isAuthed, setIsAuthed] = useState(
    () => sessionStorage.getItem(ADMIN_SESSION_KEY) === "1",
  );
  const [activeNav, setActiveNav] = useState("order");
  const [navDirection, setNavDirection] = useState(1);
  const shouldReduceMotion = useReducedMotion();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef(null);

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setIsAuthed(false);
    setMobileMenuOpen(false);
  };

  if (!isAuthed) {
    return <AdminLogin onSuccess={() => setIsAuthed(true)} />;
  }

  // Orders view state
  const [orderTab, setOrderTab] = useState("all");
  const [selectedOrderId, setSelectedOrderId] = useState(
    () => orders[0]?.id ?? null,
  );
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [sortBy, setSortBy] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [timelineTitle, setTimelineTitle] = useState("");
  const [timelineLocation, setTimelineLocation] = useState("");
  const [proofLightboxOrderId, setProofLightboxOrderId] = useState(null);
  const [fetchedProofs, setFetchedProofs] = useState({});

  // Products view state
  const [productCategory, setProductCategory] = useState("All products");
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Collections view state
  const [collectionModalOpen, setCollectionModalOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState(null);

  // Reviews view state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);

  // Guide videos view state
  const [guideVideoModalOpen, setGuideVideoModalOpen] = useState(false);
  const [editingGuideVideo, setEditingGuideVideo] = useState(null);

  // Promo banner view state
  const [bannerForm, setBannerForm] = useState(() => ({
    ...DEFAULT_PROMO_BANNER,
    ...(promoBanner || {}),
  }));
  const [bannerSaving, setBannerSaving] = useState(false);
  const [bottleUploadName, setBottleUploadName] = useState("");
  const [backgroundUploadName, setBackgroundUploadName] = useState("");

  useEffect(() => {
    if (bannerSaving || !promoBanner) return;
    setBannerForm({
      ...DEFAULT_PROMO_BANNER,
      ...promoBanner,
    });
  }, [promoBanner, bannerSaving]);

  // Contact inquiries inbox state
  const [selectedInquiryId, setSelectedInquiryId] = useState(null);

  useEffect(() => {
    if (!contactInquiries.length) {
      setSelectedInquiryId(null);
      return;
    }
    if (
      !selectedInquiryId ||
      !contactInquiries.some((item) => item.id === selectedInquiryId)
    ) {
      setSelectedInquiryId(contactInquiries[0].id);
    }
  }, [contactInquiries, selectedInquiryId]);

  // Statistics view state
  const [chartMode, setChartMode] = useState("area");
  const [hoveredMonthIndex, setHoveredMonthIndex] = useState(null);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2600);
  };

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir("desc");
    }
  };

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== "Cancelled");
    const totalRevenue = validOrders.reduce(
      (sum, order) => sum + orderTotal(order),
      0,
    );
    const dispatchCount = orders.filter(
      (o) => o.status === "In Transit" || o.status === "Packed",
    ).length;
    const pendingCount = orders.filter((o) => o.status === "Processing").length;
    const completedCount = orders.filter(
      (o) => o.status === "Delivered",
    ).length;
    return {
      totalRevenue,
      dispatchCount,
      pendingCount,
      completedCount,
    };
  }, [orders]);

  const monthlyStats = useMemo(() => {
    const orderRevenueByMonth = Array(12).fill(0);
    orders.forEach((order) => {
      if (order.status === "Cancelled") return;
      const parsed = order.createdAt ? new Date(order.createdAt) : null;
      const monthIdx =
        parsed && !Number.isNaN(parsed.getTime())
          ? parsed.getMonth()
          : new Date().getMonth();
      orderRevenueByMonth[monthIdx] += orderTotal(order);
    });

    const months = monthlyVisitors.map((entry, idx) => ({
      month: entry.month,
      visitors: entry.count,
      revenue: orderRevenueByMonth[idx],
    }));

    const totalVisitors = months.reduce((sum, m) => sum + m.visitors, 0);
    const annualRevenue = months.reduce((sum, m) => sum + m.revenue, 0);
    const maxRevenue = Math.max(1, ...months.map((m) => m.revenue));
    const bestMonth = months.reduce(
      (best, m) => (m.revenue > best.revenue ? m : best),
      months[0],
    );
    const currentMonthIdx = new Date().getMonth();
    const currentMonthVisitors = months[currentMonthIdx]?.visitors ?? 0;

    return {
      months,
      totalVisitors,
      annualRevenue,
      maxRevenue,
      bestMonth,
      currentMonthVisitors,
    };
  }, [orders, monthlyVisitors]);

  const filteredOrders = useMemo(() => {
    const list = orders.filter((order) => matchesOrderTab(order, orderTab));

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortBy === "id") cmp = a.id.localeCompare(b.id);
      if (sortBy === "date")
        cmp = (a.createdAt || "").localeCompare(b.createdAt || "");
      if (sortBy === "price") cmp = orderTotal(a) - orderTotal(b);
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [orders, orderTab, sortBy, sortDir]);

  const filteredProducts = useMemo(() => {
    return products.filter(
      (product) =>
        productCategory === "All products" ||
        product.category === productCategory,
    );
  }, [products, productCategory]);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
    { id: "order", label: "Order", icon: ShoppingCart },
    { id: "statistic", label: "Statistic", icon: PieChart },
    { id: "product", label: "Product", icon: Package },
    { id: "collections", label: "Collections", icon: Sparkles },
    { id: "banner", label: "Banner", icon: ImageIcon },
    { id: "contact", label: "Contact", icon: Phone },
    { id: "reviews", label: "Reviews", icon: Star },
    { id: "videos", label: "Videos", icon: Film },
    { id: "stock", label: "Shipping", icon: Tag },
  ];

  const handleSelectNav = (nextId) => {
    if (nextId === activeNav) {
      setMobileMenuOpen(false);
      return;
    }
    const currentIndex = navItems.findIndex((item) => item.id === activeNav);
    const nextIndex = navItems.findIndex((item) => item.id === nextId);
    setNavDirection(nextIndex >= currentIndex ? 1 : -1);
    setActiveNav(nextId);
    setMobileMenuOpen(false);
  };

  const handleSaveProduct = async (formData) => {
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, formData);
        showToast(`Updated "${formData.name}"`);
      } else {
        await addProduct(formData);
        showToast(`Added "${formData.name}"`);
      }
      setModalOpen(false);
      setEditingProduct(null);
    } catch (err) {
      showToast(err?.message || "Failed to save product to Firebase");
    }
  };

  const handleSaveCollection = async (formData) => {
    try {
      if (editingCollection) {
        await updateCollection(editingCollection.id, formData);
        showToast(`Updated "${formData.name}" collection`);
      } else {
        await addCollection(formData);
        showToast(`Added "${formData.name}" to Collections`);
      }
      setCollectionModalOpen(false);
      setEditingCollection(null);
    } catch (err) {
      showToast(err?.message || "Failed to save collection to Firebase");
    }
  };

  const handleSaveReview = async (formData) => {
    try {
      if (editingReview) {
        await updateReview(editingReview.id, formData);
        showToast(`Updated review by "${formData.name}"`);
      } else {
        await addReview(formData);
        showToast(`Added review by "${formData.name}"`);
      }
      setReviewModalOpen(false);
      setEditingReview(null);
    } catch (err) {
      showToast(err?.message || "Failed to save review to Firebase");
    }
  };

  const handleSaveGuideVideo = async (formData) => {
    if (editingGuideVideo) {
      await updateGuideVideo(editingGuideVideo.id, formData);
      showToast(`Updated "${formData.title}"`);
    } else {
      await addGuideVideo(formData);
      showToast(`Uploaded "${formData.title}" to Guide`);
    }
    setGuideVideoModalOpen(false);
    setEditingGuideVideo(null);
  };

  const handleBannerImageUpload = async (event, field) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const maxDimension = field === "backgroundImage" ? 1600 : 900;
      const compressed = await compressImageFile(file, maxDimension, 0.84, {
        // Bottle must stay transparent (no white box behind it).
        mimeType: field === "bottleImage" ? "image/png" : "image/jpeg",
      });
      if (!compressed) return;
      setBannerForm((current) => ({ ...current, [field]: compressed }));
      if (field === "bottleImage") setBottleUploadName(file.name);
      else setBackgroundUploadName(file.name);
    } catch {
      showToast("Could not read that image file");
    }
  };

  const handleSavePromoBanner = async (event) => {
    event.preventDefault();
    if (!bannerForm.heading.trim()) {
      showToast("Banner heading is required");
      return;
    }
    setBannerSaving(true);
    try {
      await updatePromoBanner({
        ...bannerForm,
        taglineBg:
          bannerForm.taglineBg ||
          promoBanner?.taglineBg ||
          DEFAULT_PROMO_BANNER.taglineBg,
        taglineText:
          bannerForm.taglineText ||
          promoBanner?.taglineText ||
          DEFAULT_PROMO_BANNER.taglineText,
        ctaLabel:
          promoBanner?.ctaLabel || DEFAULT_PROMO_BANNER.ctaLabel,
        ctaHref: promoBanner?.ctaHref || DEFAULT_PROMO_BANNER.ctaHref,
        bottleAlt:
          promoBanner?.bottleAlt || DEFAULT_PROMO_BANNER.bottleAlt,
      });
      showToast("Homepage banner updated");
    } catch (err) {
      showToast(err?.message || "Failed to save banner");
    } finally {
      setBannerSaving(false);
    }
  };

  const handleResetPromoBanner = async () => {
    setBannerSaving(true);
    try {
      await resetPromoBanner();
      setBottleUploadName("");
      setBackgroundUploadName("");
      showToast("Banner reset to defaults");
    } catch (err) {
      showToast(err?.message || "Failed to reset banner");
    } finally {
      setBannerSaving(false);
    }
  };

  const getOrderPaymentProof = (order) => {
    if (!order) return null;
    const proofId = order.paymentProofId || order.id;
    const proofDoc =
      paymentProofs[proofId] ||
      paymentProofs[order.id] ||
      fetchedProofs[proofId] ||
      fetchedProofs[order.id] ||
      null;
    const imageData =
      proofDoc?.imageData || order.paymentProofUrl || "";
    if (!imageData) return null;
    return {
      imageData,
      recipient:
        proofDoc?.recipient || order.shipment?.recipient || "Customer",
      email: proofDoc?.email || order.email || "",
      createdAt: proofDoc?.createdAt || order.createdAt || "",
    };
  };

  useEffect(() => {
    if (!expandedOrderId) return;
    const order = orders.find((item) => item.id === expandedOrderId);
    if (!order) return;
    const proofId = order.paymentProofId || order.id;
    if (paymentProofs[proofId]?.imageData || order.paymentProofUrl) return;

    let cancelled = false;
    getDoc(doc(db, "paymentProofs", proofId))
      .then((snapshot) => {
        if (cancelled || !snapshot.exists()) return;
        setFetchedProofs((prev) => ({
          ...prev,
          [proofId]: { id: snapshot.id, ...snapshot.data() },
        }));
      })
      .catch((err) => {
        console.error("Failed to load payment proof:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [expandedOrderId, orders, paymentProofs]);

  const handleMarkInquiryRead = async (inquiry, read = true) => {
    try {
      await markContactInquiryRead(inquiry.id, read);
      showToast(read ? "Marked as read" : "Marked as unread");
    } catch (err) {
      showToast(err?.message || "Failed to update inquiry");
    }
  };

  const handleDeleteInquiry = async (inquiry) => {
    try {
      await deleteContactInquiry(inquiry.id);
      if (selectedInquiryId === inquiry.id) setSelectedInquiryId(null);
      showToast(`Deleted message from ${inquiry.name}`);
    } catch (err) {
      showToast(err?.message || "Failed to delete inquiry");
    }
  };

  const handleAddTimeline = (event, orderId) => {
    event.preventDefault();
    if (!timelineTitle.trim()) return;
    addOrderTimelineEvent(orderId, timelineTitle, timelineLocation);
    setTimelineTitle("");
    setTimelineLocation("");
    showToast("Timeline update posted");
  };

  const headerTitle = {
    dashboard: "Dashboard",
    order: "Order",
    statistic: "Statistic",
    product: "Product",
    collections: "Collections",
    banner: "Promo Banner",
    contact: "Contact Us",
    reviews: "Reviews",
    videos: "Guide Videos",
    stock: "Shipping & Fees",
  }[activeNav];

  const headerSubtitle = {
    dashboard: `${orders.length} orders · ${products.length} fragrances`,
    order: `${filteredOrders.length} orders found`,
    statistic: `${formatNaira(metrics.totalRevenue)} total revenue`,
    product: `${filteredProducts.length} fragrances in catalog`,
    collections: `${collections.length} featured homepage collections`,
    banner: "Edit the Fine Fragrance homepage banner",
    contact: `${contactInquiries.filter((item) => !item.read).length} unread · ${contactInquiries.length} total inquiries`,
    reviews: `${reviews.length} client reviews on homepage`,
    videos: `${guideVideos.length} videos on the Guide page`,
    stock: `${shippingDestinations.length} delivery zones configured`,
  }[activeNav];

  return (
    <div className="min-h-screen bg-[#F9F6ED] p-0 font-sans text-[#1b2e26] sm:p-6 lg:p-8">
      {/* Main Elevated Shell */}
      <div className="mx-auto flex min-h-screen max-w-7xl overflow-hidden rounded-none bg-white shadow-none sm:min-h-[calc(100vh-3rem)] sm:rounded-[28px] sm:shadow-[0_24px_70px_-24px_rgba(6,80,58,0.22)]">
        {/* Mobile Drawer Backdrop */}
        {mobileMenuOpen && (
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-[#06503A]/30 backdrop-blur-[1px] lg:hidden"
          />
        )}

        {/* Left Forest Green Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[min(16.5rem,85vw)] shrink-0 flex-col bg-[#06503A] py-8 pl-6 pr-0 text-white shadow-[12px_0_40px_-20px_rgba(6,80,58,0.55)] transition-transform duration-300 lg:static lg:w-60 lg:translate-x-0 lg:shadow-none ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between pr-6">
            <Link
              to="/"
              aria-label="Eauphoria Scents home"
              className="inline-flex shrink-0 flex-col items-center leading-none text-white"
            >
              <span className="relative font-serif text-2xl uppercase tracking-[0.12em]">
                Eauphoria
                <sup className="absolute -right-3 top-0 text-[9px] tracking-normal">
                  ®
                </sup>
              </span>
              <span className="pt-1 font-sans text-[10px] uppercase tracking-[0.3em]">
                Scents
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close sidebar"
              className="grid size-8 place-items-center rounded-full text-white/75 hover:bg-white/10 lg:hidden"
            >
              <X className="size-4" />
            </button>
          </div>

          <nav aria-label="Admin navigation" className="mt-12 flex-1 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  className={`relative flex w-full items-center gap-3.5 rounded-l-full py-3.5 pl-5 pr-6 text-left font-sans text-sm font-medium transition-colors duration-200 ${
                    active
                      ? "z-10 text-[#06503A]"
                      : "z-0 text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {active && (
                    <Motion.span
                      layoutId="admin-active-nav-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      className="pointer-events-none absolute inset-0 rounded-l-full bg-white"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        className="pointer-events-none absolute -top-5 right-0 size-5 text-white"
                      >
                        <path
                          d="M20 0 L20 20 L0 20 A20 20 0 0 0 20 0 Z"
                          fill="currentColor"
                        />
                      </svg>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        className="pointer-events-none absolute -bottom-5 right-0 size-5 text-white"
                      >
                        <path
                          d="M0 0 L20 0 L20 20 A20 20 0 0 0 0 0 Z"
                          fill="currentColor"
                        />
                      </svg>
                    </Motion.span>
                  )}
                  <Icon
                    className={`relative z-10 size-[18px] shrink-0 transition-colors duration-200 ${
                      active ? "text-[#06503A]" : "text-white/80"
                    }`}
                  />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto space-y-2 pr-6 pt-6">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full rounded-full border border-white/20 px-4 py-2.5 text-left text-xs font-medium text-white/85 transition hover:bg-white/10 hover:text-white"
            >
              Log out
            </button>
          </div>
        </aside>

        {/* Right White Main Content */}
        <main className="min-w-0 flex-1 bg-white px-4 py-5 sm:px-8 sm:py-8 lg:px-10 lg:py-9">
          {/* Top Header Row */}
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#06503A]/15 text-[#06503A] transition hover:bg-[#F9F6ED] lg:hidden"
              >
                <Menu className="size-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-sans text-[1.65rem] font-bold tracking-tight text-[#14231d] sm:text-[1.75rem]">
                  {headerTitle}
                </h1>
                <p className="mt-0.5 truncate font-sans text-xs text-neutral-400">
                  {headerSubtitle}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-[#06503A]/15 px-4 py-2 text-xs font-medium text-[#06503A] transition hover:bg-[#F9F6ED] lg:hidden"
            >
              Log out
            </button>
          </header>

          {syncError && (
            <div
              role="alert"
              className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 font-sans text-xs text-red-700"
            >
              Firebase sync error: {syncError}
            </div>
          )}

          <AnimatePresence mode="wait" initial={false}>
            <Motion.div
              key={activeNav}
              initial={
                shouldReduceMotion
                  ? false
                  : { opacity: 0, y: navDirection > 0 ? -24 : 24 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: navDirection > 0 ? 20 : -20 }
              }
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
              }
            >
          {/* ORDER VIEW (Default — matches reference screenshot) */}
          {activeNav === "order" && (
            <div className="mt-7">
              {/* Filter Tabs + Date Range */}
              <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <div className="-mx-1 flex items-center gap-5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] sm:gap-6 [&::-webkit-scrollbar]:hidden">
                  {ORDER_TABS.map((tab) => {
                    const active = orderTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setOrderTab(tab.id)}
                        className={`relative shrink-0 pb-2 font-sans text-sm font-medium transition ${
                          active
                            ? "text-[#06503A] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:rounded-full after:bg-[#06503A]"
                            : "text-neutral-400 hover:text-[#06503A]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="hidden items-center gap-2 text-xs text-neutral-500 sm:flex">
                  <span className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-[11px] font-medium text-neutral-600">
                    <Calendar className="size-3.5 text-[#06503A]" />
                    08 Dec 2026
                  </span>
                  <span className="text-[11px] font-medium text-neutral-400">
                    To
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-[11px] font-medium text-neutral-600">
                    <Calendar className="size-3.5 text-[#06503A]" />
                    13 Dec 2026
                  </span>
                </div>
              </div>

              {/* Column Header Strip */}
              <div className="mt-6 hidden grid-cols-[6.5rem_11.5rem_minmax(0,1fr)_6.5rem_6.5rem_6.5rem_5rem] items-center gap-3 rounded-xl bg-[#F9F6ED] px-5 py-3 text-[11px] font-semibold text-neutral-600 md:grid">
                <button
                  type="button"
                  onClick={() => toggleSort("id")}
                  className="inline-flex items-center gap-1 text-left hover:text-[#06503A]"
                >
                  Id
                  <ChevronDown className="size-3" />
                </button>
                <span>Name</span>
                <span>Address</span>
                <button
                  type="button"
                  onClick={() => toggleSort("date")}
                  className="inline-flex items-center gap-1 text-left hover:text-[#06503A]"
                >
                  Date
                  <ChevronDown className="size-3" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleSort("price")}
                  className="inline-flex items-center gap-1 text-left hover:text-[#06503A]"
                >
                  Price
                  <ChevronUp className="size-3" />
                </button>
                <span>Status</span>
                <span className="text-right">Action</span>
              </div>

              {/* Card Rows */}
              <div className="mt-3 space-y-3">
                {filteredOrders.length === 0 ? (
                  <div className="rounded-2xl border border-neutral-200/80 py-14 text-center">
                    <p className="font-serif text-2xl text-[#06503A]">
                      No orders found
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setOrderTab("all");
                      }}
                      className="mt-3 rounded-full bg-[#06503A] px-4 py-2 text-xs font-medium text-white"
                    >
                      Show all orders
                    </button>
                  </div>
                ) : (
                  filteredOrders.map((order) => {
                    const activeSelectedId = orders.some(
                      (o) => o.id === selectedOrderId,
                    )
                      ? selectedOrderId
                      : (orders[0]?.id ?? null);
                    const isSelected = activeSelectedId === order.id;
                    const isExpanded = expandedOrderId === order.id;
                    const statusUi = getStatusDisplay(order.status);

                    return (
                      <div key={order.id} className="space-y-2">
                        <div
                          onClick={() => setSelectedOrderId(order.id)}
                          className={`cursor-pointer rounded-2xl px-4 py-4 text-sm transition-all duration-200 sm:px-5 sm:py-3.5 sm:text-xs ${
                            isSelected
                              ? "scale-[1.01] bg-[#06503A] text-white shadow-[0_18px_36px_-14px_rgba(6,80,58,0.55)]"
                              : "border border-neutral-200/80 bg-white text-neutral-700 hover:border-[#06503A]/30 hover:bg-[#F9F6ED]/40"
                          }`}
                        >
                          {/* Mobile card */}
                          <div className="md:hidden">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex min-w-0 items-center gap-3">
                                <span
                                  className={`grid size-10 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                                    isSelected
                                      ? "bg-[#E0B790] text-[#1a1209]"
                                      : "bg-[#F9F6ED] text-[#06503A]"
                                  }`}
                                >
                                  {getInitials(order.shipment?.recipient)}
                                </span>
                                <div className="min-w-0">
                                  <p
                                    className={`truncate font-semibold ${
                                      isSelected
                                        ? "text-white"
                                        : "text-[#14231d]"
                                    }`}
                                  >
                                    {order.shipment?.recipient}
                                  </p>
                                  <p
                                    className={`mt-0.5 text-xs ${
                                      isSelected
                                        ? "text-white/70"
                                        : "text-neutral-500"
                                    }`}
                                  >
                                    #{order.id.replace("ORD-", "")} ·{" "}
                                    {formatOrderDate(order.createdAt)}
                                  </p>
                                  {getOrderPaymentProof(order) ? (
                                    <span
                                      className={`mt-1 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider ${
                                        isSelected
                                          ? "text-[#E0B790]"
                                          : "text-[#06503A]"
                                      }`}
                                    >
                                      <ImageIcon className="size-3" />
                                      Payment proof
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                              <div
                                className="flex shrink-0 items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedOrderId(order.id);
                                    setExpandedOrderId(
                                      isExpanded ? null : order.id,
                                    );
                                  }}
                                  aria-label={`Manage ${order.id}`}
                                  className={`grid size-9 place-items-center rounded-lg transition ${
                                    isSelected
                                      ? "bg-white/15 text-white hover:bg-white/25"
                                      : "text-neutral-500 hover:bg-[#F9F6ED] hover:text-[#06503A]"
                                  }`}
                                >
                                  <Settings className="size-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedOrderId(order.id);
                                    setExpandedOrderId(
                                      isExpanded ? null : order.id,
                                    );
                                  }}
                                  aria-label={`Toggle details for ${order.id}`}
                                  className={`grid size-9 place-items-center rounded-lg transition ${
                                    isSelected
                                      ? "bg-white/15 text-white hover:bg-white/25"
                                      : "text-neutral-500 hover:bg-[#F9F6ED] hover:text-[#06503A]"
                                  }`}
                                >
                                  {isExpanded ? (
                                    <ChevronUp className="size-4" />
                                  ) : (
                                    <ChevronDown className="size-4" />
                                  )}
                                </button>
                              </div>
                            </div>
                            <p
                              className={`mt-3 line-clamp-2 text-xs leading-relaxed ${
                                isSelected
                                  ? "text-white/80"
                                  : "text-neutral-500"
                              }`}
                            >
                              {order.shipment?.deliveryAddress ||
                                order.destination}
                            </p>
                            <div className="mt-3 flex items-center justify-between gap-3">
                              <span
                                className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                                  isSelected
                                    ? statusUi.activeText
                                    : statusUi.text
                                }`}
                              >
                                <span
                                  className={`size-2 rounded-full ${
                                    isSelected
                                      ? statusUi.activeDot
                                      : statusUi.dot
                                  }`}
                                />
                                {statusUi.label}
                              </span>
                              <span
                                className={`text-sm font-semibold ${
                                  isSelected ? "text-white" : "text-[#14231d]"
                                }`}
                              >
                                {formatNaira(orderTotal(order))}
                              </span>
                            </div>
                          </div>

                          {/* Desktop row */}
                          <div className="hidden grid-cols-[6.5rem_11.5rem_minmax(0,1fr)_6.5rem_6.5rem_6.5rem_5rem] items-center gap-3 md:grid">
                            <span
                              className={`font-semibold ${
                                isSelected ? "text-white" : "text-[#14231d]"
                              }`}
                            >
                              #{order.id.replace("ORD-", "")}
                            </span>

                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className={`grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold ${
                                  isSelected
                                    ? "bg-[#E0B790] text-[#1a1209]"
                                    : "bg-[#F9F6ED] text-[#06503A]"
                                }`}
                              >
                                {getInitials(order.shipment?.recipient)}
                              </span>
                              <div className="min-w-0">
                                <span
                                  className={`block truncate font-medium ${
                                    isSelected
                                      ? "text-white"
                                      : "text-[#14231d]"
                                  }`}
                                >
                                  {order.shipment?.recipient}
                                </span>
                                {getOrderPaymentProof(order) ? (
                                  <span
                                    className={`mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider ${
                                      isSelected
                                        ? "text-[#E0B790]"
                                        : "text-[#06503A]"
                                    }`}
                                  >
                                    <ImageIcon className="size-3" />
                                    Proof
                                  </span>
                                ) : null}
                              </div>
                            </div>

                            <span
                              className={`truncate ${
                                isSelected
                                  ? "text-white/85"
                                  : "text-neutral-500"
                              }`}
                            >
                              {order.shipment?.deliveryAddress ||
                                order.destination}
                            </span>

                            <span
                              className={
                                isSelected
                                  ? "text-white/85"
                                  : "text-neutral-500"
                              }
                            >
                              {formatOrderDate(order.createdAt)}
                            </span>

                            <span
                              className={`font-semibold ${
                                isSelected ? "text-white" : "text-[#14231d]"
                              }`}
                            >
                              {formatNaira(orderTotal(order))}
                            </span>

                            <span
                              className={`inline-flex items-center gap-1.5 font-medium ${
                                isSelected
                                  ? statusUi.activeText
                                  : statusUi.text
                              }`}
                            >
                              <span
                                className={`size-2 rounded-full ${
                                  isSelected
                                    ? statusUi.activeDot
                                    : statusUi.dot
                                }`}
                              />
                              {statusUi.label}
                            </span>

                            <div
                              className="flex items-center justify-end gap-1.5"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedOrderId(order.id);
                                  setExpandedOrderId(
                                    isExpanded ? null : order.id,
                                  );
                                }}
                                aria-label={`Manage ${order.id}`}
                                className={`grid size-7 place-items-center rounded-lg transition ${
                                  isSelected
                                    ? "bg-white/15 text-white hover:bg-white/25"
                                    : "text-neutral-500 hover:bg-[#F9F6ED] hover:text-[#06503A]"
                                }`}
                              >
                                <Settings className="size-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedOrderId(order.id);
                                  setExpandedOrderId(
                                    isExpanded ? null : order.id,
                                  );
                                }}
                                aria-label={`Toggle details for ${order.id}`}
                                className={`grid size-7 place-items-center rounded-lg transition ${
                                  isSelected
                                    ? "bg-white/15 text-white hover:bg-white/25"
                                    : "text-neutral-500 hover:bg-[#F9F6ED] hover:text-[#06503A]"
                                }`}
                              >
                                {isExpanded ? (
                                  <ChevronUp className="size-3.5" />
                                ) : (
                                  <ChevronDown className="size-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Expandable Order Management Drawer */}
                        {isExpanded && (
                          <div className="space-y-5 rounded-2xl border border-[#06503A]/15 bg-[#F9F6ED]/70 p-5 text-xs">
                            {(() => {
                              const proof = getOrderPaymentProof(order);
                              return (
                                <div className="rounded-xl border border-[#06503A]/20 bg-white p-4">
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#06503A]">
                                        Customer payment proof
                                      </p>
                                      <p className="mt-1 text-sm font-semibold text-[#14231d]">
                                        {proof?.recipient ||
                                          order.shipment?.recipient ||
                                          "Customer"}
                                      </p>
                                      {(proof?.email || order.email) && (
                                        <p className="text-neutral-500">
                                          {proof?.email || order.email}
                                        </p>
                                      )}
                                    </div>
                                    {proof ? (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setProofLightboxOrderId(order.id)
                                        }
                                        className="inline-flex items-center gap-1 rounded-lg bg-[#06503A] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:opacity-90"
                                      >
                                        <ImageIcon className="size-3" />
                                        View full screenshot
                                      </button>
                                    ) : null}
                                  </div>
                                  {proof ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setProofLightboxOrderId(order.id)
                                      }
                                      className="mt-3 block w-full overflow-hidden rounded-lg bg-[#F9F6ED]"
                                    >
                                      <img
                                        src={proof.imageData}
                                        alt={`Payment proof for ${order.id}`}
                                        className="max-h-72 w-full object-contain"
                                      />
                                    </button>
                                  ) : (
                                    <p className="mt-3 rounded-lg border border-dashed border-neutral-200 bg-[#F9F6ED]/80 px-3 py-5 text-center text-neutral-400">
                                      {order.hasPaymentProof ||
                                      order.paymentStatus === "proof_submitted"
                                        ? "Loading payment screenshot…"
                                        : "No payment screenshot for this order yet."}
                                    </p>
                                  )}
                                </div>
                              );
                            })()}

                            <div className="grid gap-6 lg:grid-cols-2">
                            <div className="space-y-4">
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                  <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                                    Order Status
                                  </p>
                                  <p className="mt-0.5 text-neutral-600">
                                    Tracking #{order.shipment?.trackingNumber}
                                  </p>
                                  {order.paymentMethod ? (
                                    <p className="mt-1 text-neutral-500">
                                      {order.paymentMethod}
                                      {order.paymentStatus
                                        ? ` · ${order.paymentStatus}`
                                        : ""}
                                    </p>
                                  ) : null}
                                </div>
                                <CustomSelect
                                  ariaLabel={`Update status for ${order.id}`}
                                  value={order.status}
                                  options={ORDER_STATUSES}
                                  onChange={(nextStatus) => {
                                    updateOrderStatus(order.id, nextStatus);
                                    showToast(
                                      `${order.id} updated to ${nextStatus}`,
                                    );
                                  }}
                                  className="min-w-[140px]"
                                />
                              </div>

                              <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                                  Items ({order.items?.length || 0})
                                </p>
                                <ul className="mt-2 space-y-1.5">
                                  {(order.items || []).map((item) => (
                                    <li
                                      key={item.id}
                                      className="flex items-center justify-between rounded-xl bg-white px-3 py-2"
                                    >
                                      <span className="font-medium text-[#14231d]">
                                        {item.name}{" "}
                                        <span className="text-neutral-400">
                                          ×{item.quantity ?? 1}
                                        </span>
                                      </span>
                                      <span className="font-semibold text-[#06503A]">
                                        {formatNaira(
                                          item.price * (item.quantity ?? 1),
                                        )}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  deleteOrder(order.id);
                                  setExpandedOrderId(null);
                                  showToast(`Deleted ${order.id}`);
                                }}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                              >
                                <Trash2 className="size-3.5" />
                                Delete order
                              </button>
                            </div>

                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                                Tracking Timeline
                              </p>
                              <form
                                onSubmit={(e) => handleAddTimeline(e, order.id)}
                                className="mt-2 flex flex-col gap-2 sm:flex-row"
                              >
                                <input
                                  type="text"
                                  value={timelineTitle}
                                  onChange={(e) =>
                                    setTimelineTitle(e.target.value)
                                  }
                                  placeholder="Post tracking note..."
                                  className="min-w-0 flex-1 rounded-xl border border-[#06503A]/15 bg-white px-3 py-2 text-xs text-[#14231d] placeholder:text-neutral-400 focus:border-[#06503A] focus:outline-none"
                                />
                                <input
                                  type="text"
                                  value={timelineLocation}
                                  onChange={(e) =>
                                    setTimelineLocation(e.target.value)
                                  }
                                  placeholder="Location"
                                  className="w-full rounded-xl border border-[#06503A]/15 bg-white px-3 py-2 text-xs text-[#14231d] placeholder:text-neutral-400 focus:border-[#06503A] focus:outline-none sm:w-28"
                                />
                                <button
                                  type="submit"
                                  className="rounded-xl bg-[#06503A] px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                                >
                                  Post
                                </button>
                              </form>

                              <ol className="mt-3 space-y-2.5">
                                {(order.timeline || []).map((entry, idx) => (
                                  <li
                                    key={`${entry.date}-${entry.time}-${idx}`}
                                    className="flex gap-3 text-xs"
                                  >
                                    <span className="w-14 shrink-0 text-neutral-400">
                                      {entry.date}
                                    </span>
                                    <div className="border-l border-[#06503A]/20 pl-3">
                                      <p className="font-medium text-[#14231d]">
                                        {entry.title}
                                      </p>
                                      <p className="text-neutral-500">
                                        {entry.location}
                                      </p>
                                    </div>
                                  </li>
                                ))}
                              </ol>
                            </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer Pagination Strip */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-400">
                <span>
                  Showing 01–{String(filteredOrders.length).padStart(2, "0")} of{" "}
                  {String(orders.length).padStart(2, "0")}
                </span>
                <div className="flex items-center gap-2">
                  <span className="grid size-7 place-items-center rounded-lg text-neutral-400">
                    <ChevronLeft className="size-3.5" />
                  </span>
                  <span className="grid size-7 place-items-center rounded-lg bg-[#06503A] font-semibold text-white">
                    1
                  </span>
                  <span className="grid size-7 place-items-center rounded-lg text-neutral-400">
                    <ChevronRight className="size-3.5" />
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* DASHBOARD VIEW */}
          {activeNav === "dashboard" && (
            <div className="mt-7 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: "Total Revenue",
                    value: formatNaira(metrics.totalRevenue),
                    note: "Active + completed",
                  },
                  {
                    label: "In Dispatch",
                    value: metrics.dispatchCount,
                    note: "Packed & in transit",
                  },
                  {
                    label: "Pending",
                    value: metrics.pendingCount,
                    note: "Awaiting fulfillment",
                  },
                  {
                    label: "Catalog Size",
                    value: products.length,
                    note: "Live fragrances",
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-neutral-200/80 bg-[#F9F6ED]/55 p-5"
                  >
                    <p className="text-xs text-neutral-500">{stat.label}</p>
                    <p className="mt-2 text-2xl font-bold text-[#06503A]">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[11px] text-neutral-400">
                      {stat.note}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-neutral-200/80 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-sans text-sm font-semibold text-[#14231d]">
                      New Orders
                    </h2>
                    <p className="mt-0.5 text-xs text-neutral-400">
                      Latest customer orders and requested fragrances
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectNav("order")}
                    className="text-xs font-medium text-[#06503A] hover:underline"
                  >
                    View all orders
                  </button>
                </div>

                {orders.length === 0 ? (
                  <p className="mt-4 rounded-xl border border-dashed border-neutral-200 py-8 text-center text-xs text-neutral-400">
                    No orders yet.
                  </p>
                ) : (
                  <div className="mt-4 space-y-2.5">
                    {[...orders]
                      .sort((a, b) =>
                        (b.createdAt || "").localeCompare(a.createdAt || ""),
                      )
                      .map((order) => {
                        const recipient =
                          order.shipment?.recipient || "Customer";
                        const statusInfo = getStatusDisplay(order.status);
                        const productSummary = (order.items || [])
                          .map((item) =>
                            (item.quantity ?? 1) > 1
                              ? `${item.name} × ${item.quantity}`
                              : item.name,
                          )
                          .join(", ");

                        return (
                          <button
                            key={order.id}
                            type="button"
                            onClick={() => {
                              setSelectedOrderId(order.id);
                              setExpandedOrderId(order.id);
                              handleSelectNav("order");
                            }}
                            className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200/80 bg-[#F9F6ED]/45 px-4 py-3 text-left transition hover:border-[#06503A]/30 hover:bg-[#F9F6ED]"
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#06503A]/10 text-xs font-semibold text-[#06503A]">
                                {getInitials(recipient)}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-[#14231d]">
                                  {recipient}
                                </p>
                                <p className="mt-0.5 truncate text-xs text-neutral-500">
                                  {productSummary || "No items listed"}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-4 text-xs">
                              <span
                                className={`inline-flex items-center gap-1.5 font-medium ${statusInfo.text}`}
                              >
                                <span
                                  className={`size-1.5 rounded-full ${statusInfo.dot}`}
                                />
                                {statusInfo.label}
                              </span>
                              <span className="font-semibold text-[#06503A]">
                                {formatNaira(orderTotal(order))}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STATISTIC VIEW */}
          {activeNav === "statistic" && (
            <div className="mt-7 space-y-6">
              {/* Top KPI Cards */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-neutral-200/80 bg-[#F9F6ED]/60 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-neutral-500">
                      Site Visitors
                    </p>
                    <span className="grid size-8 place-items-center rounded-xl bg-[#06503A]/10 text-[#06503A]">
                      <Users className="size-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold text-[#06503A]">
                    {monthlyStats.totalVisitors.toLocaleString("en-NG")}
                  </p>
                  <p className="mt-1 text-[11px] text-neutral-500">
                    {monthlyStats.currentMonthVisitors.toLocaleString("en-NG")}{" "}
                    visitors this month
                  </p>
                </div>

                <div className="rounded-2xl border border-neutral-200/80 bg-[#06503A] p-5 text-white">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-[#E0B790]">
                      Annual Revenue
                    </p>
                    <span className="grid size-8 place-items-center rounded-xl bg-white/10 text-[#E0B790]">
                      <TrendingUp className="size-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold">
                    {formatNaira(monthlyStats.annualRevenue)}
                  </p>
                  <p className="mt-1 text-[11px] text-white/75">
                    {formatNaira(metrics.totalRevenue)} from {orders.length}{" "}
                    active orders
                  </p>
                </div>

                <div className="rounded-2xl border border-neutral-200/80 bg-[#F9F6ED]/60 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-neutral-500">
                      Top Month ({monthlyStats.bestMonth?.month})
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSelectNav("order")}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#06503A] hover:underline"
                    >
                      Orders
                      <ArrowUpRight className="size-3" />
                    </button>
                  </div>
                  <p className="mt-3 text-2xl font-bold text-[#06503A]">
                    {formatNaira(monthlyStats.bestMonth?.revenue)}
                  </p>
                  <p className="mt-1 text-[11px] text-neutral-500">
                    {monthlyStats.bestMonth?.visitors.toLocaleString("en-NG")}{" "}
                    site visitors
                  </p>
                </div>
              </div>

              {/* Monthly Revenue Graph */}
              {(() => {
                const chartWidth = 720;
                const chartHeight = 230;
                const padLeft = 56;
                const padRight = 20;
                const padTop = 20;
                const padBottom = 34;
                const innerW = chartWidth - padLeft - padRight;
                const innerH = chartHeight - padTop - padBottom;
                const yMax = Math.ceil(monthlyStats.maxRevenue / 100000) * 100000 || 100000;
                const points = monthlyStats.months.map((m, idx) => {
                  const x =
                    padLeft +
                    (idx / Math.max(1, monthlyStats.months.length - 1)) *
                      innerW;
                  const y = padTop + innerH - (m.revenue / yMax) * innerH;
                  return { ...m, idx, x, y };
                });

                const linePath = points
                  .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
                  .join(" ");
                const areaPath = `${linePath} L ${points[points.length - 1].x} ${
                  padTop + innerH
                } L ${points[0].x} ${padTop + innerH} Z`;
                const activePoint =
                  hoveredMonthIndex !== null
                    ? points[hoveredMonthIndex]
                    : points[points.length - 1];

                return (
                  <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-sans text-sm font-semibold text-[#14231d]">
                          Revenue Graph (Jan – Dec)
                        </h2>
                        <p className="mt-0.5 text-xs text-neutral-400">
                          {activePoint.month}:{" "}
                          <span className="font-semibold text-[#06503A]">
                            {formatNaira(activePoint.revenue)}
                          </span>{" "}
                          · {activePoint.visitors.toLocaleString("en-NG")}{" "}
                          visitors
                        </p>
                      </div>

                      <div className="inline-flex rounded-xl border border-neutral-200 bg-[#F9F6ED]/70 p-1 text-xs">
                        {[
                          { id: "area", label: "Line" },
                          { id: "bar", label: "Bar" },
                        ].map((mode) => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setChartMode(mode.id)}
                            className={`rounded-lg px-3 py-1 font-medium transition ${
                              chartMode === mode.id
                                ? "bg-[#06503A] text-white"
                                : "text-neutral-600 hover:text-[#06503A]"
                            }`}
                          >
                            {mode.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 w-full overflow-x-auto">
                      <svg
                        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                        role="img"
                        aria-label="Monthly revenue graph"
                        className="h-56 w-full min-w-[520px]"
                      >
                        <defs>
                          <linearGradient
                            id="eauphoriaRevenueFill"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#06503A"
                              stopOpacity="0.24"
                            />
                            <stop
                              offset="100%"
                              stopColor="#06503A"
                              stopOpacity="0.02"
                            />
                          </linearGradient>
                        </defs>

                        {/* Horizontal grid lines */}
                        {[0, 0.25, 0.5, 0.75, 1].map((step) => {
                          const y = padTop + innerH - step * innerH;
                          const labelVal = Math.round((yMax * step) / 1000);
                          return (
                            <g key={step}>
                              <line
                                x1={padLeft}
                                y1={y}
                                x2={chartWidth - padRight}
                                y2={y}
                                stroke="#e5e7eb"
                                strokeDasharray="4 4"
                              />
                              <text
                                x={padLeft - 10}
                                y={y + 4}
                                textAnchor="end"
                                className="fill-neutral-400 text-[10px]"
                              >
                                ₦{labelVal}k
                              </text>
                            </g>
                          );
                        })}

                        {chartMode === "area" ? (
                          <>
                            <path
                              d={areaPath}
                              fill="url(#eauphoriaRevenueFill)"
                            />
                            <path
                              d={linePath}
                              fill="none"
                              stroke="#06503A"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            {points.map((p) => {
                              const isHovered = activePoint.idx === p.idx;
                              return (
                                <g
                                  key={p.month}
                                  className="cursor-pointer"
                                  onMouseEnter={() =>
                                    setHoveredMonthIndex(p.idx)
                                  }
                                  onClick={() => setHoveredMonthIndex(p.idx)}
                                >
                                  <circle
                                    cx={p.x}
                                    cy={p.y}
                                    r={isHovered ? 6 : 4}
                                    fill={isHovered ? "#E0B790" : "#06503A"}
                                    stroke="#ffffff"
                                    strokeWidth="2"
                                  />
                                  <circle
                                    cx={p.x}
                                    cy={p.y}
                                    r="14"
                                    fill="transparent"
                                  />
                                </g>
                              );
                            })}
                          </>
                        ) : (
                          points.map((p) => {
                            const barWidth = 26;
                            const barHeight = Math.max(
                              4,
                              padTop + innerH - p.y,
                            );
                            const isHovered = activePoint.idx === p.idx;
                            return (
                              <rect
                                key={p.month}
                                x={p.x - barWidth / 2}
                                y={p.y}
                                width={barWidth}
                                height={barHeight}
                                rx="7"
                                fill={isHovered ? "#E0B790" : "#06503A"}
                                className="cursor-pointer transition-colors"
                                onMouseEnter={() => setHoveredMonthIndex(p.idx)}
                                onClick={() => setHoveredMonthIndex(p.idx)}
                              />
                            );
                          })
                        )}

                        {/* X-axis month labels */}
                        {points.map((p) => (
                          <text
                            key={p.month}
                            x={p.x}
                            y={chartHeight - 10}
                            textAnchor="middle"
                            className={`text-[10px] ${
                              activePoint.idx === p.idx
                                ? "fill-[#06503A] font-semibold"
                                : "fill-neutral-400"
                            }`}
                          >
                            {p.month}
                          </text>
                        ))}
                      </svg>
                    </div>
                  </div>
                );
              })()}

              {/* Monthly Revenue Breakdown + Order Status Split */}
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-2xl border border-neutral-200/80 p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-sans text-sm font-semibold text-[#14231d]">
                      Revenue by Month
                    </h2>
                    <span className="text-[11px] text-neutral-400">
                      12-month breakdown
                    </span>
                  </div>
                  <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
                    {monthlyStats.months.map((m) => {
                      const pct = Math.round(
                        (m.revenue / monthlyStats.maxRevenue) * 100,
                      );
                      return (
                        <div key={m.month}>
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="w-8 font-semibold text-[#14231d]">
                                {m.month}
                              </span>
                              <span className="text-[11px] text-neutral-400">
                                {m.visitors.toLocaleString("en-NG")} visitors
                              </span>
                            </div>
                            <span className="font-semibold text-[#06503A]">
                              {formatNaira(m.revenue)}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#F9F6ED]">
                            <div
                              className="h-full rounded-full bg-[#06503A]"
                              style={{ width: `${Math.max(pct, 6)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-neutral-200/80 p-6">
                  <h2 className="font-sans text-sm font-semibold text-[#14231d]">
                    Order Status Split
                  </h2>
                  <div className="mt-5 space-y-4">
                    {[
                      {
                        label: "Dispatch (Packed / In Transit)",
                        count: metrics.dispatchCount,
                        color: "bg-emerald-500",
                      },
                      {
                        label: "Pending (Processing)",
                        count: metrics.pendingCount,
                        color: "bg-amber-500",
                      },
                      {
                        label: "Completed (Delivered)",
                        count: metrics.completedCount,
                        color: "bg-[#06503A]",
                      },
                    ].map((row) => {
                      const pct = orders.length
                        ? Math.round((row.count / orders.length) * 100)
                        : 0;
                      return (
                        <div key={row.label}>
                          <div className="flex justify-between text-xs">
                            <span className="text-neutral-600">
                              {row.label}
                            </span>
                            <span className="font-semibold text-[#14231d]">
                              {row.count} ({pct}%)
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#F9F6ED]">
                            <div
                              className={`h-full rounded-full ${row.color}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCT VIEW */}
          {activeNav === "product" && (
            <div className="mt-7">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-5">
                  {shopCategories.map((cat) => {
                    const active = productCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setProductCategory(cat)}
                        className={`relative pb-2 font-sans text-xs font-medium transition ${
                          active
                            ? "text-[#06503A] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:rounded-full after:bg-[#06503A]"
                            : "text-neutral-400 hover:text-[#06503A]"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetProducts();
                      showToast("Restored default catalog");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 px-3.5 py-2 text-xs font-medium text-neutral-600 transition hover:border-[#06503A]/30 hover:text-[#06503A]"
                  >
                    <RotateCcw className="size-3.5" />
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#06503A] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                  >
                    <Plus className="size-3.5" />
                    Add Product
                  </button>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {filteredProducts.map((product) => {
                  const isSelected = selectedProductId === product.id;
                  return (
                    <div
                      key={product.id}
                      onClick={() => setSelectedProductId(product.id)}
                      className={`flex cursor-pointer flex-col gap-3 rounded-2xl px-5 py-3.5 text-xs transition-all sm:flex-row sm:items-center ${
                        isSelected
                          ? "scale-[1.01] bg-[#06503A] text-white shadow-[0_18px_36px_-14px_rgba(6,80,58,0.55)]"
                          : "border border-neutral-200/80 bg-white text-neutral-700 hover:border-[#06503A]/30 hover:bg-[#F9F6ED]/40"
                      }`}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="size-12 shrink-0 rounded-xl bg-[#F9F6ED] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className={`font-semibold ${
                            isSelected ? "text-white" : "text-[#14231d]"
                          }`}
                        >
                          {product.name}
                        </p>
                        <p
                          className={`mt-0.5 truncate ${
                            isSelected ? "text-white/75" : "text-neutral-400"
                          }`}
                        >
                          {product.category} · {product.description}
                        </p>
                      </div>
                      <p
                        className={`font-semibold ${
                          isSelected ? "text-[#E0B790]" : "text-[#06503A]"
                        }`}
                      >
                        {formatNaira(product.price)}
                      </p>
                      <div
                        className="flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(product);
                            setModalOpen(true);
                          }}
                          aria-label={`Edit ${product.name}`}
                          className={`grid size-8 place-items-center rounded-lg transition ${
                            isSelected
                              ? "bg-white/15 text-white hover:bg-white/25"
                              : "text-neutral-500 hover:bg-[#F9F6ED] hover:text-[#06503A]"
                          }`}
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteProduct(product.id);
                            showToast(`Removed "${product.name}"`);
                          }}
                          aria-label={`Delete ${product.name}`}
                          className={`grid size-8 place-items-center rounded-lg transition ${
                            isSelected
                              ? "bg-white/15 text-white hover:bg-red-500/40"
                              : "text-neutral-500 hover:bg-red-50 hover:text-red-600"
                          }`}
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* COLLECTIONS VIEW */}
          {activeNav === "collections" && (
            <div className="mt-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
                <p className="text-xs text-neutral-500">
                  Manage the perfumes showcased in the homepage Collections
                  section — upload images and customize each slide&apos;s colour,
                  name, and description.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCollection(null);
                    setCollectionModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#06503A] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  <Plus className="size-3.5" />
                  Upload new perfume
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {collections.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-[0_6px_20px_-14px_rgba(0,0,0,0.12)]"
                  >
                    <div
                      className="flex items-center gap-4 p-4"
                      style={{
                        backgroundColor: item.theme.background,
                        color: item.theme.ink,
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="size-20 shrink-0 rounded-xl bg-white/70 object-cover shadow-sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className="font-script text-base leading-none"
                          style={{ color: item.theme.accent }}
                        >
                          Collections
                        </p>
                        <h3 className="mt-1 truncate font-serif text-xl font-bold uppercase">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-xs font-semibold opacity-80">
                          {formatNaira(item.price)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div className="space-y-2.5">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                            Information
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-neutral-600">
                            {item.description.join(" ")}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                            Description ({item.post?.title || `${item.name} Scents`})
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-neutral-500">
                            {item.post?.caption}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-neutral-100 pt-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            title={`Background: ${item.theme.background}`}
                            className="size-4 rounded-full border border-black/15"
                            style={{ backgroundColor: item.theme.background }}
                          />
                          <span
                            title={`Accent: ${item.theme.accent}`}
                            className="size-4 rounded-full border border-black/15"
                            style={{ backgroundColor: item.theme.accent }}
                          />
                          <span
                            title={`Text: ${item.theme.ink}`}
                            className="size-4 rounded-full border border-black/15"
                            style={{ backgroundColor: item.theme.ink }}
                          />
                          <span className="ml-1 font-mono text-[10px] text-neutral-400">
                            {item.theme.background}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCollection(item);
                              setCollectionModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-[11px] font-medium text-[#06503A] transition hover:bg-[#F9F6ED]"
                          >
                            <Pencil className="size-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${item.name}`}
                            disabled={collections.length <= 1}
                            onClick={() => {
                              deleteCollection(item.id);
                              showToast(
                                `Removed "${item.name}" from Collections`,
                              );
                            }}
                            className="grid size-7 place-items-center rounded-lg border border-neutral-200 text-neutral-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* PROMO BANNER VIEW */}
          {activeNav === "banner" && (
            <div className="mt-7 space-y-5">
              <p className="max-w-2xl text-xs text-neutral-500">
                Edit the Fine Fragrance homepage banner: tagline, heading,
                description, bottle image, and background.
              </p>

              <form
                onSubmit={handleSavePromoBanner}
                className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]"
              >
                <div className="space-y-4 rounded-2xl border border-neutral-200/80 bg-white p-5">
                  <label className="block font-sans text-xs text-[#06503A]/80">
                    Tagline
                    <input
                      type="text"
                      value={bannerForm.tagline}
                      onChange={(e) =>
                        setBannerForm((current) => ({
                          ...current,
                          tagline: e.target.value,
                        }))
                      }
                      className={inputClass}
                      placeholder="Fine Fragrance Collection"
                    />
                  </label>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block font-sans text-xs text-[#06503A]/80">
                      Tagline background
                      <span className="mt-1.5 flex items-center gap-2">
                        <input
                          type="color"
                          value={bannerForm.taglineBg || "#06503A"}
                          onChange={(e) =>
                            setBannerForm((current) => ({
                              ...current,
                              taglineBg: e.target.value,
                            }))
                          }
                          className="h-10 w-12 cursor-pointer rounded-lg border border-[#06503A]/15 bg-white p-1"
                        />
                        <input
                          type="text"
                          value={bannerForm.taglineBg || "#06503A"}
                          onChange={(e) =>
                            setBannerForm((current) => ({
                              ...current,
                              taglineBg: e.target.value,
                            }))
                          }
                          className={inputClass + " mt-0"}
                          placeholder="#06503A"
                        />
                      </span>
                    </label>
                    <label className="block font-sans text-xs text-[#06503A]/80">
                      Tagline text colour
                      <span className="mt-1.5 flex items-center gap-2">
                        <input
                          type="color"
                          value={bannerForm.taglineText || "#FFFFFF"}
                          onChange={(e) =>
                            setBannerForm((current) => ({
                              ...current,
                              taglineText: e.target.value,
                            }))
                          }
                          className="h-10 w-12 cursor-pointer rounded-lg border border-[#06503A]/15 bg-white p-1"
                        />
                        <input
                          type="text"
                          value={bannerForm.taglineText || "#FFFFFF"}
                          onChange={(e) =>
                            setBannerForm((current) => ({
                              ...current,
                              taglineText: e.target.value,
                            }))
                          }
                          className={inputClass + " mt-0"}
                          placeholder="#FFFFFF"
                        />
                      </span>
                    </label>
                  </div>

                  <label className="block font-sans text-xs text-[#06503A]/80">
                    Heading
                    <textarea
                      rows={3}
                      required
                      value={bannerForm.heading}
                      onChange={(e) =>
                        setBannerForm((current) => ({
                          ...current,
                          heading: e.target.value,
                        }))
                      }
                      className={inputClass}
                      placeholder="Contemporary fragrances designed for everyday elegance"
                    />
                  </label>

                  <label className="block font-sans text-xs text-[#06503A]/80">
                    Description
                    <textarea
                      rows={4}
                      value={bannerForm.description}
                      onChange={(e) =>
                        setBannerForm((current) => ({
                          ...current,
                          description: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </label>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-dashed border-[#06503A]/20 bg-[#F9F6ED]/50 p-4">
                      <p className="text-xs font-semibold text-[#06503A]">
                        Bottle image
                      </p>
                      <p className="mt-1 truncate text-[11px] text-[#06503A]/55">
                        {bottleUploadName ||
                          "Use a PNG with transparent background"}
                      </p>
                      {bannerForm.bottleImage ? (
                        <img
                          src={bannerForm.bottleImage}
                          alt=""
                          className="mt-3 mx-auto max-h-28 object-contain"
                        />
                      ) : null}
                      <label className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#06503A] px-3.5 py-2 text-[11px] font-semibold text-white">
                        <Upload className="size-3.5" />
                        Upload bottle
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleBannerImageUpload(e, "bottleImage")
                          }
                        />
                      </label>
                    </div>

                    <div className="rounded-2xl border border-dashed border-[#06503A]/20 bg-[#F9F6ED]/50 p-4">
                      <p className="text-xs font-semibold text-[#06503A]">
                        Background image
                      </p>
                      <p className="mt-1 truncate text-[11px] text-[#06503A]/55">
                        {backgroundUploadName || "Wide banner background"}
                      </p>
                      {bannerForm.backgroundImage ? (
                        <img
                          src={bannerForm.backgroundImage}
                          alt=""
                          className="mt-3 h-20 w-full rounded-lg object-cover"
                        />
                      ) : null}
                      <label className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#06503A] px-3.5 py-2 text-[11px] font-semibold text-white">
                        <Upload className="size-3.5" />
                        Upload background
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleBannerImageUpload(e, "backgroundImage")
                          }
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4">
                    <button
                      type="button"
                      disabled={bannerSaving}
                      onClick={handleResetPromoBanner}
                      className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 px-4 py-2 text-xs font-medium text-neutral-600 transition hover:border-[#06503A]/30 hover:text-[#06503A] disabled:opacity-50"
                    >
                      <RotateCcw className="size-3.5" />
                      Reset defaults
                    </button>
                    <button
                      type="submit"
                      disabled={bannerSaving}
                      className="rounded-full bg-[#06503A] px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                    >
                      {bannerSaving ? "Saving…" : "Save banner"}
                    </button>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-[#f1e3d3] shadow-[0_6px_20px_-14px_rgba(0,0,0,0.12)]">
                  <p className="border-b border-[#06503A]/10 bg-white/70 px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                    Live preview
                  </p>
                  <div className="relative isolate min-h-[22rem] overflow-hidden">
                    {bannerForm.backgroundImage ? (
                      <img
                        src={bannerForm.backgroundImage}
                        alt=""
                        className="absolute inset-0 -z-10 size-full object-cover"
                      />
                    ) : null}
                    <div className="grid gap-5 p-6 lg:grid-cols-2 lg:items-center">
                      <div>
                        <span
                          className="inline-block rounded-sm px-3 py-1.5 font-script text-lg"
                          style={{
                            backgroundColor:
                              bannerForm.taglineBg || "#06503A",
                            color: bannerForm.taglineText || "#FFFFFF",
                          }}
                        >
                          {bannerForm.tagline || "Tagline"}
                        </span>
                        <h3 className="mt-4 font-heading text-2xl uppercase leading-tight text-[#06503A]">
                          {bannerForm.heading || "Heading"}
                        </h3>
                        <p className="mt-3 text-xs leading-relaxed text-neutral-700">
                          {bannerForm.description || "Description"}
                        </p>
                        <span className="mt-5 inline-block border border-[#06503A] px-5 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#06503A]">
                          {bannerForm.ctaLabel || "Shop now"}
                        </span>
                      </div>
                      <div className="flex justify-center">
                        {bannerForm.bottleImage ? (
                          <img
                            src={bannerForm.bottleImage}
                            alt=""
                            className="max-h-48 rotate-[16deg] object-contain"
                          />
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* CONTACT VIEW */}
          {activeNav === "contact" && (
            <div className="mt-7 space-y-5">
              <p className="max-w-2xl text-xs text-neutral-500">
                Messages clients send from the Contact page appear here.
              </p>

              {contactInquiries.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-neutral-200 px-6 py-12 text-center text-xs text-neutral-400">
                  No inquiries yet. When a client submits the Contact form, it
                  will show up in this inbox.
                </div>
              ) : (
                <div className="grid gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)]">
                  <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white">
                    <ul className="divide-y divide-neutral-100">
                      {contactInquiries.map((inquiry) => {
                        const isSelected = selectedInquiryId === inquiry.id;
                        return (
                          <li key={inquiry.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedInquiryId(inquiry.id);
                                if (!inquiry.read) {
                                  handleMarkInquiryRead(inquiry, true);
                                }
                              }}
                              className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition ${
                                isSelected
                                  ? "bg-[#F9F6ED]"
                                  : "hover:bg-neutral-50"
                              }`}
                            >
                              <span
                                className={`mt-1.5 size-2 shrink-0 rounded-full ${
                                  inquiry.read
                                    ? "bg-neutral-200"
                                    : "bg-[#06503A]"
                                }`}
                                aria-hidden="true"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="flex items-center justify-between gap-2">
                                  <span
                                    className={`truncate text-sm ${
                                      inquiry.read
                                        ? "font-medium text-neutral-700"
                                        : "font-semibold text-[#14231d]"
                                    }`}
                                  >
                                    {inquiry.name}
                                  </span>
                                  <span className="shrink-0 text-[10px] text-neutral-400">
                                    {formatOrderDate(
                                      inquiry.createdAt ||
                                        (inquiry.createdAtMs
                                          ? new Date(
                                              inquiry.createdAtMs,
                                            ).toISOString()
                                          : ""),
                                    )}
                                  </span>
                                </span>
                                <span className="mt-0.5 block truncate text-[11px] text-neutral-500">
                                  {inquiry.inquiryType}
                                  {inquiry.email ? ` · ${inquiry.email}` : ""}
                                </span>
                                <span className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-neutral-600">
                                  {inquiry.message}
                                </span>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {(() => {
                    const selected =
                      contactInquiries.find(
                        (item) => item.id === selectedInquiryId,
                      ) || null;
                    if (!selected) return null;
                    return (
                      <article className="rounded-2xl border border-neutral-200/80 bg-white p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-100 pb-4">
                          <div>
                            <h3 className="font-sans text-base font-semibold text-[#14231d]">
                              {selected.name}
                            </h3>
                            <p className="mt-1 text-xs text-neutral-500">
                              {selected.inquiryType}
                              {" · "}
                              {formatOrderDate(
                                selected.createdAt ||
                                  (selected.createdAtMs
                                    ? new Date(
                                        selected.createdAtMs,
                                      ).toISOString()
                                    : ""),
                              )}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                handleMarkInquiryRead(
                                  selected,
                                  !selected.read,
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-[11px] font-medium text-[#06503A] transition hover:bg-[#F9F6ED]"
                            >
                              <Check className="size-3" />
                              {selected.read ? "Mark unread" : "Mark read"}
                            </button>
                            <a
                              href={`mailto:${selected.email}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-[11px] font-medium text-[#06503A] transition hover:bg-[#F9F6ED]"
                            >
                              <Mail className="size-3" />
                              Reply
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDeleteInquiry(selected)}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-[11px] font-medium text-red-600 transition hover:bg-red-50"
                            >
                              <Trash2 className="size-3" />
                              Delete
                            </button>
                          </div>
                        </div>

                        <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                          <div>
                            <dt className="text-neutral-400">Email</dt>
                            <dd className="mt-0.5 font-medium text-[#14231d]">
                              {selected.email || "—"}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-neutral-400">Phone</dt>
                            <dd className="mt-0.5 font-medium text-[#14231d]">
                              {selected.phone || "—"}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-neutral-400">Scent profile</dt>
                            <dd className="mt-0.5 font-medium text-[#14231d]">
                              {selected.scentProfile || "—"}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-neutral-400">
                              Product / order
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#14231d]">
                              {selected.productOrOrder || "—"}
                            </dd>
                          </div>
                        </dl>

                        <div className="mt-5 rounded-xl bg-[#F9F6ED] px-4 py-3">
                          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#06503A]/70">
                            Message
                          </p>
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#14231d]">
                            {selected.message}
                          </p>
                        </div>
                      </article>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {/* REVIEWS VIEW */}
          {activeNav === "reviews" && (
            <div className="mt-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-neutral-500">
                  Manage client testimonials displayed on the homepage.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingReview(null);
                    setReviewModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#06503A] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  <Plus className="size-3.5" />
                  Add review
                </button>
              </div>

              {reviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-neutral-200 px-6 py-12 text-center text-xs text-neutral-400">
                  No reviews yet. Click &ldquo;Add review&rdquo; to publish one to the homepage.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {reviews.map((review) => (
                      <article
                        key={review.id}
                        className="flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-[0_6px_20px_-14px_rgba(0,0,0,0.12)]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div>
                                <h3 className="font-sans text-sm font-semibold text-[#14231d]">
                                  {review.name}
                                </h3>
                                <div className="mt-0.5 flex items-center gap-0.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      className={`size-3.5 ${
                                        star <= (review.rating || 5)
                                          ? "fill-[#b87b48] text-[#b87b48]"
                                          : "text-neutral-200"
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                          {review.screenshot ? (
                            <img
                              src={review.screenshot}
                              alt={`Proof photo from ${review.name}`}
                              className="mt-3 h-28 w-full rounded-xl object-cover object-top"
                            />
                          ) : null}
                          <p className="mt-3 text-xs leading-relaxed text-neutral-600">
                            &ldquo;{review.text}&rdquo;
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-end gap-1.5 border-t border-neutral-100 pt-3">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingReview(review);
                              setReviewModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-[11px] font-medium text-[#06503A] transition hover:bg-[#F9F6ED]"
                          >
                            <Pencil className="size-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete review by ${review.name}`}
                            onClick={() => {
                              deleteReview(review.id);
                              showToast(`Removed review by "${review.name}"`);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-[11px] font-medium text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 className="size-3" />
                            Delete
                          </button>
                        </div>
                      </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* GUIDE VIDEOS VIEW */}
          {activeNav === "videos" && (
            <div className="mt-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-xl text-xs text-neutral-500">
                  Add TikTok / Instagram links or upload files into The Video
                  Journal. The first video is featured; the next three appear as
                  smaller boxes.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingGuideVideo(null);
                    setGuideVideoModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#06503A] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  <Plus className="size-3.5" />
                  Add video
                </button>
              </div>

              {guideVideos.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-neutral-200 px-6 py-14 text-center">
                  <Film className="mx-auto size-8 text-[#06503A]/35" />
                  <p className="mt-3 font-serif text-xl text-[#06503A]">
                    No guide videos yet
                  </p>
                  <p className="mt-1 text-xs text-neutral-400">
                    Paste a TikTok/Instagram link or upload an MP4 for /guide.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingGuideVideo(null);
                      setGuideVideoModalOpen(true);
                    }}
                    className="mt-4 rounded-full bg-[#06503A] px-4 py-2 text-xs font-medium text-white"
                  >
                    Add first video
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {guideVideos.map((video, index) => (
                    <article
                      key={video.id}
                      className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-[0_6px_20px_-14px_rgba(0,0,0,0.12)]"
                    >
                      <div className="relative aspect-[9/16] max-h-64 w-full bg-[#06503A]/10 sm:max-h-72">
                        {video.thumbnail ? (
                          <img
                            src={video.thumbnail}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        ) : video.src ? (
                          <video
                            src={video.src}
                            muted
                            playsInline
                            preload="metadata"
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        ) : null}
                        <span className="absolute left-3 top-3 rounded-full bg-[#E0B790] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#1a1209]">
                          {index === 0 ? "Featured" : `Box ${index + 1}`}
                        </span>
                        <span className="absolute bottom-3 left-3 rounded-md bg-black/55 px-2 py-1 text-[10px] uppercase tracking-wider text-white">
                          {video.platform === "tiktok"
                            ? "TikTok"
                            : video.platform === "instagram"
                              ? "Instagram"
                              : "File"}
                        </span>
                        <span className="absolute bottom-3 right-3 rounded-md bg-black/55 px-2 py-1 text-[10px] text-white">
                          {video.duration || "0:00"}
                        </span>
                      </div>
                      <div className="p-4">
                        <h3 className="font-sans text-sm font-semibold text-[#14231d]">
                          {video.title}
                        </h3>
                        {video.description ? (
                          <p className="mt-1 line-clamp-2 text-xs text-neutral-500">
                            {video.description}
                          </p>
                        ) : null}
                        <div className="mt-4 flex flex-wrap items-center justify-end gap-1.5 border-t border-neutral-100 pt-3">
                          {index > 0 && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const topOrder =
                                    typeof guideVideos[0]?.sortOrder ===
                                    "number"
                                      ? guideVideos[0].sortOrder
                                      : 0;
                                  await updateGuideVideo(video.id, {
                                    sortOrder: topOrder - 1,
                                  });
                                  showToast(`"${video.title}" is now featured`);
                                } catch (err) {
                                  showToast(
                                    err?.message ||
                                      "Failed to update featured video",
                                  );
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-[11px] font-medium text-[#06503A] transition hover:bg-[#F9F6ED]"
                            >
                              Make featured
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingGuideVideo(video);
                              setGuideVideoModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-[11px] font-medium text-[#06503A] transition hover:bg-[#F9F6ED]"
                          >
                            <Pencil className="size-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${video.title}`}
                            onClick={async () => {
                              try {
                                await deleteGuideVideo(video.id);
                                showToast(`Removed "${video.title}"`);
                              } catch (err) {
                                showToast(
                                  err?.message || "Failed to delete video",
                                );
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-[11px] font-medium text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 className="size-3" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SHIPPING / FEES VIEW */}
          {activeNav === "stock" && (
            <div className="mt-7 max-w-2xl">
              <div className="rounded-2xl border border-neutral-200/80 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-sans text-sm font-semibold text-[#14231d]">
                      Delivery Zone Fees
                    </h2>
                    <p className="mt-0.5 text-xs text-neutral-400">
                      Synced directly to Checkout and Product Details.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      resetShippingFees();
                      showToast("Shipping fees reset");
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-3 py-1.5 text-xs text-neutral-600 hover:border-[#06503A]/30 hover:text-[#06503A]"
                  >
                    <RotateCcw className="size-3" />
                    Reset
                  </button>
                </div>

                <div className="mt-5 space-y-3">
                  {shippingDestinations.map((dest) => (
                    <label
                      key={dest.name}
                      className="flex items-center justify-between rounded-xl border border-neutral-200/80 bg-[#F9F6ED]/50 px-4 py-3 text-xs"
                    >
                      <span className="font-medium text-[#14231d]">
                        {dest.name}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-neutral-400">₦</span>
                        <input
                          type="number"
                          min="0"
                          step="500"
                          value={dest.fee}
                          onChange={(e) => {
                            updateShippingFee(dest.name, e.target.value);
                            showToast(`Updated ${dest.name} fee`);
                          }}
                          className="w-24 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-right font-semibold text-[#06503A] focus:border-[#06503A] focus:outline-none"
                        />
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
            </Motion.div>
          </AnimatePresence>
        </main>
      </div>

      {modalOpen && (
        <ProductModal
          initialProduct={editingProduct}
          onClose={() => {
            setModalOpen(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveProduct}
        />
      )}

      {collectionModalOpen && (
        <CollectionModal
          initialCollection={editingCollection}
          onClose={() => {
            setCollectionModalOpen(false);
            setEditingCollection(null);
          }}
          onSave={handleSaveCollection}
        />
      )}

      {reviewModalOpen && (
        <ReviewModal
          initialReview={editingReview}
          onClose={() => {
            setReviewModalOpen(false);
            setEditingReview(null);
          }}
          onSave={handleSaveReview}
        />
      )}

      {guideVideoModalOpen && (
        <GuideVideoModal
          initialVideo={editingGuideVideo}
          onClose={() => {
            setGuideVideoModalOpen(false);
            setEditingGuideVideo(null);
          }}
          onSave={handleSaveGuideVideo}
        />
      )}

      {proofLightboxOrderId
        ? (() => {
            const order = orders.find((o) => o.id === proofLightboxOrderId);
            const proof = getOrderPaymentProof(order);
            if (!proof) return null;
            return (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={`Payment proof for ${proofLightboxOrderId}`}
                className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4"
                onClick={() => setProofLightboxOrderId(null)}
              >
                <div
                  className="relative max-h-[90vh] w-full max-w-3xl overflow-auto rounded-2xl bg-white p-4 shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                        Payment proof · {proofLightboxOrderId}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#14231d]">
                        {proof.recipient}
                      </p>
                      {proof.email ? (
                        <p className="text-xs text-neutral-500">{proof.email}</p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      aria-label="Close payment proof"
                      onClick={() => setProofLightboxOrderId(null)}
                      className="grid size-9 place-items-center rounded-full border border-neutral-200 text-neutral-600 transition hover:bg-[#F9F6ED]"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                  <img
                    src={proof.imageData}
                    alt={`Payment proof for ${proofLightboxOrderId}`}
                    className="mx-auto max-h-[75vh] w-auto max-w-full object-contain"
                  />
                </div>
              </div>
            );
          })()
        : null}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#06503A] px-4 py-2.5 font-sans text-xs text-white shadow-xl"
        >
          <Check className="size-3.5 text-[#E0B790]" />
          {toast}
        </div>
      )}
    </div>
  );
}

export default Admin;
