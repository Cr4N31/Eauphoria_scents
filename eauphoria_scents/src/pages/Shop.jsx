import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import ProductGrid from "../components/shop/ProductGrid";
import { ShopFilters } from "../components/shop/ShopFilters";
import { shopCategories, shopStatuses } from "../data/shop";
import { useStore } from "../context/StoreContext";
import FlowSection from "../shared/FlowSection";

function Shop() {
  const { products: allProducts } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get("category");
  const categoryFromUrl =
    shopCategories.find(
      (category) =>
        category.toLowerCase().replaceAll(" ", "-") === initialCategory,
    ) || "All products";
  const [selectedStatus, setSelectedStatus] = useState("All");
  const selectedCategory = categoryFromUrl;

  const handleCategoryChange = (category) => {
    const nextSearchParams = new URLSearchParams(searchParams);
    if (category === "All products") {
      nextSearchParams.delete("category");
    } else {
      nextSearchParams.set(
        "category",
        category.toLowerCase().replaceAll(" ", "-"),
      );
    }
    setSearchParams(nextSearchParams);
  };

  const products = useMemo(
    () =>
      allProducts.filter((product) => {
        const matchesStatus =
          selectedStatus === "All" || product.status.includes(selectedStatus);
        const matchesCategory =
          selectedCategory === "All products" ||
          product.category === selectedCategory;
        return matchesStatus && matchesCategory;
      }),
    [allProducts, selectedCategory, selectedStatus],
  );

  return (
    <main className="shop-page relative isolate min-h-screen overflow-hidden bg-[#F9F6ED] px-4 pb-16 pt-32 sm:px-8 sm:pt-36">
      <div className="relative mx-auto max-w-6xl">
        <FlowSection
          as="header"
          className="mx-auto mb-8 max-w-5xl text-center sm:mb-10"
        >
          <span className="font-sans text-[10px] uppercase tracking-[0.32em] text-[#06503A]">
            Eauphoria Scents
          </span>
          <h1 className="mt-2 font-serif text-3xl text-[#06503A] sm:text-4xl">
            Find your next signature scent
          </h1>
          <p className="mx-auto mt-2 max-w-lg font-sans text-xs leading-relaxed text-neutral-600 sm:text-sm">
            Explore fragrances for yourself and for the spaces you love.
          </p>
        </FlowSection>

        <FlowSection delay={0.08} className="mb-8 sm:mb-10">
          <ShopFilters
            statuses={shopStatuses}
            categories={shopCategories}
            selectedStatus={selectedStatus}
            selectedCategory={selectedCategory}
            onStatusChange={setSelectedStatus}
            onCategoryChange={handleCategoryChange}
          />
        </FlowSection>

        <FlowSection
          delay={0.12}
          className="mb-4 flex items-center justify-between text-neutral-500"
        >
          <p className="font-sans text-xs sm:text-sm">
            {selectedCategory === "All products"
              ? "All scents"
              : selectedCategory}
          </p>
          <p className="font-sans text-xs">{products.length} items</p>
        </FlowSection>
        <FlowSection delay={0.16}>
          <ProductGrid
            key={`${selectedCategory}:${selectedStatus}`}
            products={products}
          />
        </FlowSection>
      </div>
    </main>
  );
}

export default Shop;
