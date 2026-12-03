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
        className="flex gap-1 overflow-x-auto rounded-full border border-[#06503A]/15 bg-white/80 p-1.5 text-[#06503A] shadow-sm scrollbar-none"
      >
        {statuses.map((status) => (
          <button
            key={status}
            type="button"
            aria-pressed={selectedStatus === status}
            onClick={() => onStatusChange(status)}
            className={`shrink-0 rounded-full px-4 py-2 font-sans font-[600] text-xs transition sm:px-5 ${
              selectedStatus === status
                ? "bg-[#06503A] font-semibold text-white shadow"
                : "text-[#06503A]/75 hover:bg-[#06503A]/10 hover:text-[#06503A]"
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
                ? "border-[#06503A] bg-[#06503A] text-white"
                : "border-[#06503A]/30 bg-white/70 text-[#06503A]/80 hover:border-[#06503A] hover:bg-[#06503A]/10 hover:text-[#06503A]"
            }`}
          >
            {category}
          </button>
        ))}
      </div>
    </div>
  );
}
