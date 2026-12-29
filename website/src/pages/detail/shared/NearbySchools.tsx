import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import type { NearbyPlace } from "../../../api/property/property.api";

const CATEGORY_ORDER = ["Schools", "Child care", "Transport", "Health", "Lifestyle", "Other"];

export interface NearbySchoolsProps {
  title?: string;
  places?: NearbyPlace[];
  className?: string;
}

export default function NearbySchools({ title = "Nearby places", places = [], className = "" }: NearbySchoolsProps) {
  const availableCategories = useMemo(
    () => CATEGORY_ORDER.filter((category) => places.some((place) => place.category === category)),
    [places],
  );
  const [activeTab, setActiveTab] = useState("");
  const selectedCategory = availableCategories.includes(activeTab) ? activeTab : availableCategories[0] || "";
  const [showAll, setShowAll] = useState(false);
  const filteredPlaces = places.filter((place) => place.category === selectedCategory);

  if (!places.length) return null;

  return (
    <section className={`flex flex-col gap-3.5 sm:gap-4 w-full font-helvetica ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[18px] sm:text-[1.25rem] font-medium leading-[28px] tracking-[-0.005em] text-primary-brown">{title}</h3>
        {filteredPlaces.length > 3 && (
          <button type="button" onClick={() => setShowAll((value) => !value)} className="lg:hidden inline-flex items-center gap-0.5 text-[13px] font-medium text-primary-light-brown hover:opacity-80 cursor-pointer">
            <span>{showAll ? "Show less" : "See all"}</span>
            <ChevronRight size={14} className={showAll ? "rotate-90 transition-transform" : "transition-transform"} />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {availableCategories.map((category) => (
          <button key={category} type="button" onClick={() => { setActiveTab(category); setShowAll(false); }} className={`px-4 py-1.5 lg:px-3.5 lg:py-2 rounded-full lg:rounded-xl text-[13px] lg:text-[14px] font-normal transition-all cursor-pointer ${selectedCategory === category ? "bg-primary-brown text-white border border-primary-brown shadow-xs" : "bg-white text-primary-brown hover:bg-cream border border-sand"}`}>
            {category}
          </button>
        ))}
      </div>

      <div className="w-full rounded-2xl bg-white border border-sand divide-y divide-sand overflow-hidden lg:mt-1 lg:rounded-none lg:border-0 lg:bg-transparent">
        {filteredPlaces.map((place, index) => (
          <a key={place.id} href={place.google_maps_uri || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name)}`} target="_blank" rel="noreferrer" className={`${index >= 3 && !showAll ? "hidden lg:flex" : "flex"} items-center justify-between gap-4 px-4 py-3.5 lg:py-3 lg:px-1 transition-colors hover:bg-white/40`}>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium text-primary-brown truncate">{place.name}</p>
              {place.address && <p className="text-[12px] text-primary-light-brown truncate mt-0.5">{place.address}</p>}
            </div>
            <span className="shrink-0 text-[13px] lg:text-[12px] text-primary-light-brown lg:text-muted-brown font-medium">{place.distance_km.toFixed(2)} km</span>
          </a>
        ))}
      </div>
      <p className="text-[11px] text-primary-light-brown">Places and distances provided by Google.</p>
    </section>
  );
}
