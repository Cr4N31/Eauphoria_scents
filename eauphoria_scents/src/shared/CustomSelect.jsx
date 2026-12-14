import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

function CustomSelect({
  id,
  value,
  options,
  onChange,
  ariaLabel,
  placeholder = "Select an option",
  variant = "light",
  className = "",
  buttonClassName = "",
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const fallbackId = useId();
  const listboxId = `${id || fallbackId}-listbox`;

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const normalizedOptions = options.map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt,
  );
  const selected = normalizedOptions.find((opt) => opt.value === value);

  const isDark = variant === "dark";

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 text-left transition focus:outline-none ${
          isDark
            ? "rounded-xl border border-white/10 bg-[#202020] px-4 py-3 text-sm text-white hover:border-white/25 focus:border-[#E0B790]/60"
            : "rounded-xl border border-[#06503A]/20 bg-white px-3.5 py-2.5 font-sans text-xs font-medium text-[#06503A] hover:border-[#06503A]/40 focus:border-[#06503A]"
        } ${buttonClassName}`}
      >
        <span className="truncate">{selected?.label || placeholder}</span>
        <ChevronDown
          className={`size-4 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          } ${isDark ? "text-white/60" : "text-[#06503A]/70"}`}
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          className={`absolute left-0 right-0 z-50 mt-2 max-h-60 overflow-y-auto rounded-2xl border p-1.5 shadow-[0_18px_40px_-14px_rgba(6,80,58,0.28)] ${
            isDark
              ? "border-white/15 bg-[#242424] text-white"
              : "border-[#06503A]/15 bg-white text-[#1b2e26]"
          }`}
        >
          {normalizedOptions.map((option) => {
            const isSelected = option.value === value;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left font-sans text-xs transition ${
                    isDark
                      ? isSelected
                        ? "bg-[#06503A] font-semibold text-white"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                      : isSelected
                        ? "bg-[#06503A] font-semibold text-white"
                        : "text-[#06503A] hover:bg-[#F9F6ED]"
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && <Check className="size-3.5 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default CustomSelect;
