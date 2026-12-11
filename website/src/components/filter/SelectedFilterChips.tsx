import { useState } from "react";
import { X } from "lucide-react";
import type { FilterChip } from "./selectedFilterHelpers";

type ChipsProps = {
  chips: FilterChip[];
  onRemove: (chip: FilterChip) => void;
  variant?: "light" | "tint";
  maxVisible?: number;
  className?: string;
};

export const SelectedFilterChips = ({
  chips,
  onRemove,
  variant = "light",
  maxVisible = 4,
  className = "",
}: ChipsProps) => {
  const [expanded, setExpanded] = useState(false);
  if (chips.length === 0) return null;

  const visible = expanded ? chips : chips.slice(0, maxVisible);
  const hiddenCount = chips.length - maxVisible;
  const pillStyle =
    variant === "tint"
      ? "bg-[#F3EDE6] border-[#EDE8E4] text-[#342511]"
      : "bg-white border-[#EDE8E4] text-[#342511]";

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {visible.map((chip) => (
        <span
          key={chip.id}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${pillStyle}`}
        >
          <span>{chip.label}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(chip);
            }}
            className="inline-flex items-center justify-center rounded-full p-0.5 hover:bg-black/10"
            aria-label={`Remove ${chip.label}`}
          >
            <X size={12} strokeWidth={2.2} />
          </button>
        </span>
      ))}
      {!expanded && hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium hover:opacity-80 ${pillStyle}`}
        >
          +{hiddenCount}
        </button>
      )}
      {expanded && chips.length > maxVisible && (
        <button
          type="button"
          onClick={() => setExpanded(false)}
          className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium hover:opacity-80 ${pillStyle}`}
        >
          Show less
        </button>
      )}
    </div>
  );
};
