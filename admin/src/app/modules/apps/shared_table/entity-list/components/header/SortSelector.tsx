import { useEffect, useState } from "react";
import { PopoverMenu } from "./PopoverMenu";
import { isPinnedCol } from "../../types";

type Col = { accessor: string; Header: string; alwaysVisible?: boolean };
type SortConfig = { key: string; direction: "asc" | "desc" };

type Props = {
  columns: Col[];
  sort?: string;
  direction?: "asc" | "desc";
  onSortChange: (config: SortConfig) => void;
};

const SortIcon = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m3 16 4 4 4-4" />
    <path d="M7 20V4" />
    <path d="m21 8-4-4-4 4" />
    <path d="M17 4v16" />
  </svg>
);

const SortSelector = ({ columns, sort = "", direction = "asc", onSortChange }: Props) => {
  const [draft, setDraft] = useState<SortConfig>({ key: sort, direction });
  useEffect(() => setDraft({ key: sort, direction }), [sort, direction]);

  const ordered = [...columns.filter(isPinnedCol), ...columns.filter((c) => !isPinnedCol(c))];
  const activeCol = ordered.find((c) => c.accessor === draft.key);
  const badge = activeCol ? `${activeCol.Header} · ${draft.direction === "asc" ? "Asc" : "Desc"}` : "Default";

  return (
    <PopoverMenu
      icon={SortIcon}
      label="Sort"
      title="Sort Options"
      badge={badge}
      onReset={() => {
        const reset = { key: "", direction: "asc" as const };
        setDraft(reset);
        onSortChange(reset);
      }}
      onApply={() => onSortChange(draft)}
    >
      <div className="briksy-sort-list">
        {ordered.map((col) => {
          const pinned = isPinnedCol(col);
          return (
            <div key={col.accessor} className={`briksy-sort-row${pinned ? " is-pinned" : ""}`}>
              <span className="briksy-sort-label">
                {pinned && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A89B8C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                )}
                <span>{col.Header}</span>
              </span>
              <div className="briksy-sort-seg">
                {(["asc", "desc"] as const).map((dir) => {
                  const active = draft.key === col.accessor && draft.direction === dir;
                  return (
                    <button
                      key={dir}
                      type="button"
                      className={`briksy-sort-seg-btn${active ? " is-active" : ""}`}
                      onClick={() => setDraft({ key: col.accessor, direction: dir })}
                    >
                      <span>{dir === "asc" ? "↑" : "↓"}</span>
                      <span>{dir === "asc" ? "Asc" : "Desc"}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </PopoverMenu>
  );
};

export default SortSelector;
