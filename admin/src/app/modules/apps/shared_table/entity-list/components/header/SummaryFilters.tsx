import type { QueryParams } from "../../types";

export type SummaryCardItem = {
  id: string;
  label: string;
  count: number | string;
  subtitle?: string;
  dotColor?: string;
  active?: boolean;
  filterKey?: string;
  filterKeys?: string[];
  filterValue?: unknown;
  onClick?: () => void;
};

type Props = {
  cards: SummaryCardItem[];
  params: QueryParams;
  onParamsChange: (params: QueryParams) => void;
};

export function SummaryFilters({ cards, params, onParamsChange }: Props) {
  const apply = (card: SummaryCardItem) => {
    if (card.onClick) return card.onClick();
    const keys = card.filterKeys ?? (card.filterKey ? [card.filterKey] : []);
    if (keys.length === 0) return;
    const filters = { ...params.filters };
    if (card.filterValue === undefined) keys.forEach((key) => delete filters[key]);
    else {
      keys.forEach((key) => delete filters[key]);
      if (card.filterKey) filters[card.filterKey] = card.filterValue;
    }
    onParamsChange({ ...params, filters, page: 1 });
  };

  return (
    <div className="briksy-summary-tabs" role="tablist" aria-label="Listing filters">
      {cards.map((card) => {
        const content = (
          <>
            <span className="briksy-summary-tab-label">{card.label}</span>
            <span className="briksy-summary-tab-count">
              {card.count}
            </span>
          </>
        );
        const className = `briksy-summary-tab${card.active ? " briksy-summary-tab--active briksy-summary-card--active" : ""}`;
        return card.filterKey || card.onClick
          ? <button key={card.id} type="button" role="tab" className={className} aria-selected={Boolean(card.active)} aria-pressed={Boolean(card.active)} onClick={() => apply(card)}>{content}</button>
          : <div key={card.id} className={className} role="tab" aria-selected={Boolean(card.active)} aria-pressed={Boolean(card.active)}>{content}</div>;
      })}
    </div>
  );
}
