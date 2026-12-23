import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { X } from "lucide-react";
import type { FilterChip } from "./selectedFilterHelpers";

type ChipsProps = {
  chips: FilterChip[];
  onRemove: (chip: FilterChip) => void;
  maxVisible?: number;
  className?: string;
};

const pillStyle = "bg-soft-gray border-soft-gray text-primary-brown";

export const SelectedFilterChips = ({
  chips,
  onRemove,
  maxVisible = 3,
  className = "",
}: ChipsProps) => {
  const [expanded, setExpanded] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const prevChipIdsRef = useRef<Set<string>>(new Set());

  const isExpanded = expanded && chips.length > maxVisible;
  const visible = isExpanded ? chips : chips.slice(0, maxVisible);
  const hiddenCount = chips.length - maxVisible;
  const visibleSignature = visible.map((c) => c.id).join("|");

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (!wrap || !inner) return;

    const isEmpty = chips.length === 0;
    const prevH = wrap.style.display === "none" ? 0 : wrap.offsetHeight;
    gsap.killTweensOf(wrap);

    if (isEmpty && prevH === 0) {
      prevChipIdsRef.current = new Set();
      gsap.set(wrap, { display: "none", height: 0, opacity: 0 });
      return;
    }

    if (!isEmpty) gsap.set(wrap, { display: "block", height: "auto", overflow: "hidden" });
    const nextH = isEmpty ? 0 : inner.offsetHeight;

    gsap.fromTo(
      wrap,
      { height: prevH, opacity: prevH === 0 ? 0 : 1, overflow: "hidden" },
      {
        height: nextH,
        opacity: isEmpty ? 0 : 1,
        duration: isEmpty ? 0.26 : 0.32,
        ease: isEmpty ? "power2.inOut" : "power2.out",
        onComplete: () => {
          gsap.set(
            wrap,
            isEmpty ? { display: "none" } : { height: "auto", overflow: "visible" },
          );
        },
      },
    );

    if (isEmpty) {
      prevChipIdsRef.current = new Set();
      return;
    }

    const chipEls = Array.from(inner.querySelectorAll<HTMLElement>("[data-chip-id]"));
    const entering = chipEls.filter((el) => !prevChipIdsRef.current.has(el.dataset.chipId || ""));
    if (entering.length > 0) {
      gsap.fromTo(
        entering,
        { opacity: 0, scale: 0.85, y: 6 },
        { opacity: 1, scale: 1, y: 0, duration: 0.26, stagger: 0.04, ease: "back.out(1.6)", clearProps: "transform" },
      );
    }
    prevChipIdsRef.current = new Set(chipEls.map((el) => el.dataset.chipId || ""));
  }, [chips.length, visibleSignature, isExpanded]);

  const handleRemoveChip = (chip: FilterChip, el: HTMLElement | null) => {
    if (!el) return onRemove(chip);
    gsap.set(el, { pointerEvents: "none" });
    gsap.to(el, { opacity: 0, scale: 0.82, duration: 0.16, ease: "power2.in", onComplete: () => onRemove(chip) });
  };

  return (
    <div ref={wrapRef} style={{ display: "none", height: 0, opacity: 0 }}>
      <div ref={innerRef} className={`flex flex-wrap items-center gap-2 ${className}`}>
        {visible.map((chip) => (
          <span
            key={chip.id}
            data-chip-id={chip.id}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium ${pillStyle}`}
          >
            <span>{chip.label}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveChip(chip, e.currentTarget.parentElement);
              }}
              className="inline-flex items-center justify-center rounded-full p-0.5 hover:bg-black/10 cursor-pointer"
              aria-label={`Remove ${chip.label}`}
            >
              <X size={12} strokeWidth={2.2} />
            </button>
          </span>
        ))}
        {!isExpanded && hiddenCount > 0 && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium hover:opacity-80 cursor-pointer ${pillStyle}`}
          >
            +{hiddenCount}
          </button>
        )}
        {isExpanded && (
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium hover:opacity-80 cursor-pointer ${pillStyle}`}
          >
            Show less
          </button>
        )}
      </div>
    </div>
  );
};
