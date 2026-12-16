import { useEffect, useState } from "react";
import { PopoverMenu, PopoverSearch, Switch } from "./PopoverMenu";
import { isPinnedCol } from "../../types";

type Col = { accessor: string; Header: string; alwaysVisible?: boolean };

type Props = {
  columns: Col[];
  visibleColumns: string[];
  setVisibleColumns: React.Dispatch<React.SetStateAction<string[]>>;
};

const ColumnsIcon = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3v18" /><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M3 9h18" /><path d="M3 15h18" />
  </svg>
);

const ColumnSelector = ({ columns, visibleColumns, setVisibleColumns }: Props) => {
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<string[]>(visibleColumns);
  useEffect(() => setDraft(visibleColumns), [visibleColumns]);

  const allKeys = columns.map((c) => c.accessor);
  const pinnedCols = columns.filter(isPinnedCol);
  const visibleCount = columns.filter((c) => isPinnedCol(c) || draft.includes(c.accessor)).length;
  const filtered = columns.filter((c) => c.Header.toLowerCase().includes(query.trim().toLowerCase()));
  const ordered = [...filtered.filter(isPinnedCol), ...filtered.filter((c) => !isPinnedCol(c))];

  const toggle = (accessor: string) =>
    setDraft((prev) => {
      if (!prev.includes(accessor)) return [...prev, accessor];
      const next = prev.filter((c) => c !== accessor);
      return next.length === 0 && pinnedCols.length === 0 ? prev : next;
    });

  return (
    <PopoverMenu
      icon={ColumnsIcon}
      label="Columns"
      badge={`${visibleCount} / ${columns.length} visible`}
      onReset={() => { setDraft(allKeys); setVisibleColumns(allKeys); setQuery(""); }}
      onApply={() => setVisibleColumns(draft)}
    >
      <PopoverSearch
        value={query}
        onChange={setQuery}
        placeholder="Find a column..."
        actionLabel="Show all"
        onAction={() => setDraft(allKeys)}
        meta={pinnedCols[0] ? `${pinnedCols[0].Header} is pinned` : undefined}
      />

      <div className="briksy-col-list">
        {ordered.map((col) => {
          const pinned = isPinnedCol(col);
          const isOn = pinned || draft.includes(col.accessor);
          return (
            <div key={col.accessor} className={`briksy-col-row${pinned ? " is-pinned" : ""}`}>
              <span className="briksy-col-row-left">
                {pinned ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A89B8C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#B5ACA1" aria-hidden="true">
                    <circle cx="9" cy="6" r="1.5" /><circle cx="15" cy="6" r="1.5" />
                    <circle cx="9" cy="12" r="1.5" /><circle cx="15" cy="12" r="1.5" />
                    <circle cx="9" cy="18" r="1.5" /><circle cx="15" cy="18" r="1.5" />
                  </svg>
                )}
                <span className="text-truncate">{col.Header}</span>
              </span>
              {pinned ? (
                <span className="briksy-col-pinned-badge">Pinned</span>
              ) : (
                <Switch checked={isOn} label={`Toggle ${col.Header}`} onChange={() => toggle(col.accessor)} />
              )}
            </div>
          );
        })}
      </div>
    </PopoverMenu>
  );
};

export { ColumnSelector };
