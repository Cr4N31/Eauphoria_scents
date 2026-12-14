import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

/** Mobile-only dropdown used for both filters. */
function FilterSelect({ label, ariaLabel, options, selected, onChange }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  const selectedIndex = Math.max(options.indexOf(selected), 0);

  const openList = () => {
    setActive(selectedIndex);
    setOpen(true);
  };

  const choose = (option) => {
    onChange(option);
    setOpen(false);
    buttonRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    document
      .getElementById(`${id}-opt-${active}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, open, id]);

  const handleKeyDown = (e) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) openList();
        else setActive((i) => Math.min(i + 1, options.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) openList();
        else setActive((i) => Math.max(i - 1, 0));
        break;
      case "Home":
        if (open) {
          e.preventDefault();
          setActive(0);
        }
        break;
      case "End":
        if (open) {
          e.preventDefault();
          setActive(options.length - 1);
        }
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (!open) openList();
        else choose(options[active]);
        break;
      case "Escape":
        if (open) {
          e.preventDefault();
          setOpen(false);
        }
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
    }
  };

  return (
    <div ref={rootRef} className="relative w-full">
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        className={`flex w-full items-center justify-between gap-3 rounded-full border bg-white/80 px-5 py-3 text-left font-sans text-xs font-semibold text-[#06503A] shadow-sm outline-none transition focus-visible:ring-2 focus-visible:ring-[#E0B790] ${
          open ? "border-[#06503A]" : "border-[#06503A]/30"
        }`}
      >
        <span className="truncate">
          <span className="font-medium text-[#06503A]/60">{label}: </span>
          {selected}
        </span>
        <span
          aria-hidden="true"
          className={`grid size-6 shrink-0 place-items-center rounded-full transition ${
            open ? "bg-[#06503A] text-white" : "bg-[#E0B790]/40 text-[#06503A]"
          }`}
        >
          <ChevronDown
            className={`size-3.5 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      <ul
        id={`${id}-list`}
        role="listbox"
        aria-label={label}
        className={`absolute left-0 right-0 top-full z-20 mt-2 max-h-64 origin-top overflow-auto rounded-2xl border border-[#E0B790]/60 bg-[#F9F6ED] p-1.5 shadow-[0_18px_40px_-12px_rgba(6,80,58,0.3)] transition duration-150 ${
          open
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible -translate-y-1 scale-95 opacity-0"
        }`}
      >
        {options.map((option, index) => {
          const isSelected = option === selected;
          return (
            <li
              key={option}
              id={`${id}-opt-${index}`}
              role="option"
              aria-selected={isSelected}
              onMouseEnter={() => setActive(index)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(option)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 font-sans text-sm transition-colors ${
                index === active
                  ? "bg-[#E0B790]/35 text-[#06503A]"
                  : "text-neutral-800"
              } ${isSelected ? "font-medium" : ""}`}
            >
              {option}
              {isSelected && (
                <Check
                  aria-hidden="true"
                  className="size-4 shrink-0 text-[#06503A]"
                />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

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
      {/* Mobile: both filters as dropdowns */}
      <div className="mx-auto max-w-sm space-y-3 sm:hidden">
        <FilterSelect
          label="Collection"
          ariaLabel="Filter products by collection"
          options={statuses}
          selected={selectedStatus}
          onChange={onStatusChange}
        />
        <FilterSelect
          label="Catalog"
          ariaLabel="Filter products by catalog"
          options={categories}
          selected={selectedCategory}
          onChange={onCategoryChange}
        />
      </div>

      {/* sm and up: collection pills, hugging their content */}
      <div
        role="group"
        aria-label="Filter products by collection"
        className="mx-auto hidden w-fit max-w-full flex-wrap justify-center gap-1.5 rounded-3xl border border-[#06503A]/15 bg-white/80 p-1.5 text-[#06503A] shadow-sm sm:flex"
      >
        {statuses.map((status) => (
          <button
            key={status}
            type="button"
            aria-pressed={selectedStatus === status}
            onClick={() => onStatusChange(status)}
            className={`rounded-full px-5 py-2 text-center font-sans text-xs font-semibold transition ${
              selectedStatus === status
                ? "bg-[#06503A] text-white shadow"
                : "text-[#06503A]/75 hover:bg-[#06503A]/10 hover:text-[#06503A]"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* sm and up: catalog chips */}
      <div
        role="group"
        aria-label="Filter products by catalog"
        className="hidden flex-wrap justify-center gap-2 sm:flex"
      >
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={selectedCategory === category}
            onClick={() => onCategoryChange(category)}
            className={`rounded-full border px-4 py-2 font-sans text-xs font-semibold transition ${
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
