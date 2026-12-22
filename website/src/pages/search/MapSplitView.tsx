import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ResultType } from "../../types/search";
import type { Builder } from "../../types/builder";
import type { Trader } from "../../types/trader";
import type { Property } from "../../types/property";
import { MapOrganizationCard, MapPropertyCard } from "../../components/search/MapListingCard";
import PropertyResultsMap from "../../components/search/PropertyResultsMap";
import { buildGoogleMapsEmbedUrl } from "../../utils/googleMaps";

type MapSplitItem = Property | Builder | Trader;

export default function MapSplitView({
  resultType,
  items,
}: {
  resultType: ResultType;
  items: MapSplitItem[];
}) {
  const [page, setPage] = useState(1);
  const itemsPerPage = 4;
  const totalPages = Math.max(1, Math.ceil(items.length / itemsPerPage));
  const currentPage = Math.min(page, totalPages);
  const visibleItems = items.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const firstLocatedItem = items.find((item) => {
    const record = item as Partial<Property>;
    return Boolean(record.lat || record.lng || record.address || item.location);
  }) as Partial<Property> | undefined;
  const mapSrc = buildGoogleMapsEmbedUrl({
    lat: firstLocatedItem?.lat,
    lng: firstLocatedItem?.lng,
    address: firstLocatedItem?.address || firstLocatedItem?.location,
  });

  return (
    <div className="flex flex-col lg:flex-row gap-6 w-full pr-[3%] md:pr-0">
      {/* Cards Column (desktop only; mobile shows map & pins only) */}
      <div className="hidden lg:flex w-full lg:w-[480px] xl:w-[550px] shrink-0 flex-col gap-4">
        <p className="text-[0.8125rem] text-[#8B6F54] font-medium">
          Showing {visibleItems.length} of {items.length} results
        </p>

        <div className="flex flex-col gap-4">
          {visibleItems.map((item) =>
            resultType === "trader" ? (
              <MapOrganizationCard key={item.id} item={item as Trader} kind="trader" />
            ) : resultType === "builder" ? (
              <MapOrganizationCard key={item.id} item={item as Builder} kind="builder" />
            ) : (
              <MapPropertyCard key={item.id} item={item as Property} />
            ),
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-1.5 py-4 shrink-0">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="w-8 h-8 flex items-center justify-center rounded-full border border-[#EDE8E4] hover:bg-[#F0EBE4] transition-colors disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4 text-primary-brown" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-8 h-8 text-[0.8rem] font-medium rounded-full transition-colors ${
                  currentPage === n
                    ? "bg-primary-brown text-white"
                    : "border border-[#EDE8E4] text-primary-brown hover:bg-[#F0EBE4]"
                }`}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="w-8 h-8 flex items-center justify-center rounded-full border border-[#EDE8E4] hover:bg-[#F0EBE4] transition-colors disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4 text-primary-brown" />
            </button>
          </div>
        )}
      </div>

      {/* Map Column */}
      <div className="w-full h-[65dvh] min-h-[420px] lg:h-[calc(100vh-160px)] lg:flex-1 lg:sticky lg:top-28 lg:self-start rounded-2xl overflow-hidden border border-[#EBE5D9]">
        {resultType === "property" || resultType === "commercial" || resultType === "auction" ? (
          <PropertyResultsMap properties={items as Property[]} />
        ) : (
          <iframe
            title="Map"
            width="100%"
            height="100%"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src={mapSrc}
            className="w-full h-full border-0"
          />
        )}
      </div>
    </div>
  );
}
