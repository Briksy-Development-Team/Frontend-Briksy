import { useState } from "react";
import { ChevronRight } from "lucide-react";

export type SchoolType = "Primary" | "Secondary" | "Child Care";

export interface SchoolItem {
  id: string;
  name: string;
  level: string; // e.g. "Combined", "Primary", "Secondary", "Child Care"
  sector: string; // e.g. "Government", "Independent", "Community", "Private"
  distance: string; // e.g. "0.52km"
  category: SchoolType;
}

export const DEFAULT_NEARBY_SCHOOLS: SchoolItem[] = [
  // Primary / Combined
  {
    id: "sch-1",
    name: "Observatory Hill Environmental Education Centre",
    level: "Combined",
    sector: "Government",
    distance: "0.52km",
    category: "Primary",
  },
  {
    id: "sch-2",
    name: "Fort Street Public School",
    level: "Primary",
    sector: "Government",
    distance: "0.59km",
    category: "Primary",
  },
  {
    id: "sch-3",
    name: "St Mary's Cathedral College",
    level: "Combined",
    sector: "Independent",
    distance: "0.97km",
    category: "Primary",
  },
  {
    id: "sch-4",
    name: "Plunkett Street Public School",
    level: "Primary",
    sector: "Government",
    distance: "1.23km",
    category: "Primary",
  },
  {
    id: "sch-5",
    name: "St Andrew's Cathedral School",
    level: "Combined",
    sector: "Independent",
    distance: "1.27km",
    category: "Primary",
  },

  // Secondary
  {
    id: "sch-6",
    name: "Fort Street High School",
    level: "Secondary",
    sector: "Government",
    distance: "1.10km",
    category: "Secondary",
  },
  {
    id: "sch-7",
    name: "Sydney Girls High School",
    level: "Secondary",
    sector: "Government",
    distance: "1.85km",
    category: "Secondary",
  },
  {
    id: "sch-8",
    name: "Sydney Boys High School",
    level: "Secondary",
    sector: "Government",
    distance: "1.90km",
    category: "Secondary",
  },
  {
    id: "sch-9",
    name: "St Andrew's Cathedral School",
    level: "Combined",
    sector: "Independent",
    distance: "1.27km",
    category: "Secondary",
  },
  {
    id: "sch-10",
    name: "St Aloysius' College",
    level: "Secondary",
    sector: "Independent",
    distance: "2.15km",
    category: "Secondary",
  },

  // Child Care
  {
    id: "sch-11",
    name: "KU Maybanke Early Learning Centre",
    level: "Child Care",
    sector: "Community",
    distance: "0.45km",
    category: "Child Care",
  },
  {
    id: "sch-12",
    name: "Guardian Childcare & Education",
    level: "Child Care",
    sector: "Private",
    distance: "0.60km",
    category: "Child Care",
  },
  {
    id: "sch-13",
    name: "Active Kids Early Learning Centre",
    level: "Child Care",
    sector: "Private",
    distance: "0.75km",
    category: "Child Care",
  },
  {
    id: "sch-14",
    name: "Goodstart Early Learning Sydney",
    level: "Child Care",
    sector: "Not-for-Profit",
    distance: "0.95km",
    category: "Child Care",
  },
];

export interface NearbySchoolsProps {
  title?: string;
  schools?: SchoolItem[];
  className?: string;
}

export default function NearbySchools({
  title,
  schools = DEFAULT_NEARBY_SCHOOLS,
  className = "",
}: NearbySchoolsProps) {
  const [activeTab, setActiveTab] = useState<SchoolType>("Primary");
  const [showAll, setShowAll] = useState(false);

  const filteredSchools = schools.filter((item) => item.category === activeTab);

  return (
    <section className={`flex flex-col gap-3.5 sm:gap-4 w-full font-helvetica ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[18px] sm:text-[1.25rem] font-medium leading-[28px] tracking-[-0.005em] text-primary-brown">
            {title}
          </h3>
          {filteredSchools.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="lg:hidden inline-flex items-center gap-0.5 text-[13px] font-medium text-[#7C5F42] hover:opacity-80 cursor-pointer"
            >
              <span>{showAll ? "Show less" : "See all"}</span>
              <ChevronRight size={14} className={showAll ? "rotate-90 transition-transform" : "transition-transform"} />
            </button>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {(["Primary", "Secondary", "Child Care"] as SchoolType[]).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveTab(tab);
                setShowAll(false);
              }}
              className={`px-4 py-1.5 lg:px-3.5 lg:py-2 rounded-full lg:rounded-xl text-[13px] lg:text-[14px] font-normal transition-all cursor-pointer ${
                isActive
                  ? "bg-primary-brown text-white border border-primary-brown shadow-xs"
                  : "bg-white text-primary-brown hover:bg-[#F8F4EE] border border-[#EDE8E4]"
              }`}
            >
              {tab === "Child Care" ? "Child care" : tab}
            </button>
          );
        })}
      </div>

      <div className="w-full rounded-2xl bg-white border border-[#EDE8E4] divide-y divide-[#EDE8E4] overflow-hidden lg:mt-1 lg:rounded-none lg:border-0 lg:bg-transparent">
        {filteredSchools.map((item, idx) => (
          <div
            key={item.id}
            className={`${idx >= 3 && !showAll ? "hidden lg:flex" : "flex"} items-center justify-between gap-4 px-4 py-3.5 lg:py-3 lg:px-1 transition-colors hover:bg-white/40`}
          >
            <div className="min-w-0 flex-1 lg:flex lg:items-center lg:justify-between lg:gap-4">
              <p className="text-[14px] font-medium text-primary-brown truncate lg:flex-1 lg:pr-2">{item.name}</p>
              <div className="flex items-center gap-1.5 text-[12px] text-[#7C5F42] lg:text-[#8B6F54] mt-0.5 lg:mt-0 lg:gap-12 lg:shrink-0">
                <span className="lg:w-24 lg:text-left">{item.level}</span>
                <span className="lg:hidden">·</span>
                <span className="lg:w-24 lg:text-left">{item.sector}</span>
              </div>
            </div>

            <span className="shrink-0 text-[13px] lg:text-[12px] text-[#7C5F42] lg:text-[#8B6F54] lg:w-16 lg:text-right font-normal lg:font-medium">
              {item.distance.replace(/(\d)(km)/i, "$1 $2")}
            </span>
          </div>
        ))}

        {filteredSchools.length === 0 && (
          <p className="p-6 text-sm text-[#8B6F54]">No {activeTab.toLowerCase()} options recorded nearby.</p>
        )}
      </div>
    </section>
  );
}
