export function ShopFilters({
  statuses,
  categories,
  selectedStatus,
  selectedCategory,
  onStatusChange,
  onCategoryChange,
}) {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      <div
        aria-label="Filter products by collection"
        className="flex gap-1 overflow-x-auto rounded-full border border-[#dce5d8] bg-white/80 p-1.5 text-[#344238] shadow-sm scrollbar-none"
      >
        {statuses.map((status) => (
          <button
            key={status}
            type="button"
            aria-pressed={selectedStatus === status}
            onClick={() => onStatusChange(status)}
            className={`shrink-0 rounded-full px-4 py-2 font-sans font-[600] text-xs transition sm:px-5 ${
              selectedStatus === status
                ? "bg-[#50c878] font-semibold text-white shadow"
                : "text-[#344238]/75 hover:bg-[#e8f0e7] hover:text-[#26382b]"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div
        aria-label="Filter products by catalog"
        className="flex gap-2 overflow-x-auto pb-1 scrollbar-none"
      >
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={selectedCategory === category}
            onClick={() => onCategoryChange(category)}
            className={`shrink-0 rounded-full font-sans font-[600] border px-4 py-2 text-xs transition ${
              selectedCategory === category
                ? "border-[#50c878] bg-[#50c878] text-white"
                : "border-[#cfd9ca] bg-white/70 text-[#4c594d] hover:border-[#91aa8b] hover:bg-[#e8f0e7] hover:text-[#26382b]"
            }`}
          >
            {category}
          </button>
        ))}
      </div>
    </div>
  );
}
