import type { ResultType } from "../../types/search";
import type { FilterTab } from "../../components/filter/filterTypes";
import { useEffect, useState } from "react";
import ProfileGridCard from "../../components/cards/ProfileGridCard";
import AgentGridCard from "../../components/cards/agent/AgentGridCard";
import PropertyGridCard from "../../components/cards/property/PropertyGridCard";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useListingDataWithLoading } from "./useListingData";
import { PropertyGridCardSkeleton } from "../../components/skeletons";

const GRID =
  "grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-6"; 
  
  const ITEMS_PER_PAGE = 10;

export default function FullListView({
  resultType,
  section,
  tab = null,
}: {
  resultType: ResultType;
  section: "popular" | "newly";
  tab?: FilterTab | null;
}) {
  const [page, setPage] = useState(1);
  const { items: allItems, isLoading } = useListingDataWithLoading(resultType, "", tab, section);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [resultType, section, tab]);

  const items = allItems;

  const totalItems = items.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE) || 1;
  const currentItems = items.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const startIdx = totalItems === 0 ? 0 : (page - 1) * ITEMS_PER_PAGE + 1;
  const endIdx = Math.min(page * ITEMS_PER_PAGE, totalItems);

  const getTitle = () => {
    const typeName = tab || (resultType === "property" ? "properties" : resultType === "commercial" ? "commercial properties" : resultType === "auction" ? "auctions" : resultType === "builder" ? "builders" : "professionals");
    const countText = totalItems === 0 ? "No" : totalItems;
    return `${countText} licensed ${typeName} · Showing ${startIdx}–${endIdx}`;
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between py-2">
        <h2 className="text-[1.5rem] font-medium text-primary-brown tracking-tight">{getTitle()}</h2>
      </div>

      {isLoading ? (
        <PropertyGridCardSkeleton count={8} gridClassName={GRID} />
      ) : (
        <div className={GRID}>
          {currentItems.map((item) => (
            tab === "Real Estate Agents" ? (
              <AgentGridCard key={item.id} item={item} />
            ) : tab === "Buyer Agents" ? (
              <ProfileGridCard key={item.id} item={item} />
            ) : resultType === "trader" || resultType === "builder" ? (
              <ProfileGridCard key={item.id} item={item} />
            ) : (
              <PropertyGridCard key={item.id} item={item} />
            )
          ))}
        </div>
      )}

      {totalPages >= 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="flex items-center justify-center w-10 h-10 rounded-lg border border-primary-bleach bg-white text-primary-brown disabled:opacity-50 hover:bg-cream transition-colors">
            <ChevronLeft size={20} />
          </button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => setPage(p)} className={`flex items-center justify-center w-10 h-10 rounded-lg transition-colors ${page === p ? "bg-primary-brown text-white font-medium" : "border border-primary-bleach bg-white text-primary-brown hover:bg-cream"}`}>
                {p}
              </button>
            ))}
          </div>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="flex items-center justify-center w-10 h-10 rounded-lg border border-primary-bleach bg-white text-primary-brown disabled:opacity-50 hover:bg-cream transition-colors">
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
