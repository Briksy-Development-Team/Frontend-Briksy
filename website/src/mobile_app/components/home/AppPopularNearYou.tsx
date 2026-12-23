import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useNavMenu } from "../../../hooks/useNavMenu";
import type { ResultType } from "../../../types/search";
import { useListingDataWithLoading } from "../../../pages/search/useListingData";
import TraderListCard from "../../../components/cards/trader/TraderListCard";
import BuilderListCard from "../../../components/cards/builder/BuilderListCard";
import PropertyListCard from "../../../components/cards/property/PropertyListCard";
import { PropertyListCardSkeleton, BuilderListCardSkeleton } from "../../../components/skeletons";

const NAV_META: Record<string, { id: string; resultType: ResultType }> = {
  "/result?type=real-estate": { id: "real-estate", resultType: "property" },
  "/agents": { id: "agents", resultType: "builder" },
  "/builders": { id: "builders", resultType: "builder" },
  "/professionals": { id: "traders", resultType: "trader" },
  "/commercials": { id: "commercial", resultType: "commercial" },
};

export default function AppPopularNearYou({ initialCategoryId = "real-estate", maxItems = 6 }: { initialCategoryId?: string; maxItems?: number }) {
  const navMenu = useNavMenu();
  const [searchParams, setSearchParams] = useSearchParams();

  const categories = navMenu.map((item) => ({
    ...item,
    ...(NAV_META[item.to] ?? { id: item.label.toLowerCase().replace(/[^a-z0-9]+/g, "-"), resultType: "property" as ResultType }),
  }));

  const urlTab = searchParams.get("tab");
  const activeSubTab = searchParams.get("sub");
  const active = categories.find((c) => c.id === urlTab) ?? categories.find((c) => c.id === initialCategoryId) ?? categories[0];

  const { items, isLoading } = useListingDataWithLoading(active.resultType, "", activeSubTab, "popular", active.id);

  const setTabParams = (tab: string, sub: string | null) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", tab);
    if (sub) next.set("sub", sub);
    else next.delete("sub");
    setSearchParams(next, { replace: true });
  };

  const seeAllUrl = (activeSubTab && active.children.find((s) => s.label === activeSubTab)?.to) || active.to;
  const isOrg = active.resultType === "trader" || active.resultType === "builder";

  return (
    <section className="space-y-3.5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-medium text-primary-brown tracking-tight">Popular near you</h2>
        <Link to={seeAllUrl} className="text-xs text-primary-light-brown hover:text-primary-brown font-medium flex items-center gap-1 transition-colors">
          <span>See all</span>
          <ArrowRight size={13} />
        </Link>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide py-1 -mx-4 px-4">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setTabParams(cat.id, null)}
            className={`py-1.5 px-3.5 text-xs font-medium rounded-full transition-all text-center whitespace-nowrap cursor-pointer shrink-0 ${
              cat.id === active.id
                ? "bg-primary-brown text-white shadow-xs"
                : "bg-white text-primary-light-brown border border-sand hover:bg-cream hover:text-primary-brown"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {active.children.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide py-0.5 -mx-4 px-4">
          {active.children.map((sub) => {
            const isAll = sub.label.toLowerCase() === "all";
            const isSelected = isAll ? !activeSubTab : activeSubTab === sub.label;
            return (
              <button
                key={sub.to}
                type="button"
                onClick={() => setTabParams(active.id, isAll ? null : sub.label)}
                className={`py-1 px-3 text-[11px] rounded-full transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                  isSelected ? "bg-muted-brown text-white font-medium" : "bg-beige-surface text-primary-light-brown hover:bg-oat-hover font-normal"
                }`}
              >
                {sub.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        {isLoading ? (
          isOrg ? <BuilderListCardSkeleton count={3} /> : <PropertyListCardSkeleton count={3} />
        ) : items.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center text-primary-light-brown gap-1">
            <span className="text-sm font-medium">No results found</span>
            <span className="text-xs text-muted-brown">Try selecting another tab or category</span>
          </div>
        ) : (
          items.slice(0, maxItems).map((item) =>
            active.resultType === "trader" ? <TraderListCard key={item.id} item={item} /> :
            active.resultType === "builder" ? <BuilderListCard key={item.id} item={item} /> :
            <PropertyListCard key={item.id} item={item} />,
          )
        )}
      </div>
    </section>
  );
}
