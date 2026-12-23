import { useState } from "react";
import { Check, ChevronDown, MapPin, Navigation } from "lucide-react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Bathtub01Icon,
  BedDoubleIcon,
  Car01Icon,
  Home03Icon,
  House01Icon,
  KitchenUtensilsIcon,
  MetroIcon,
  Sun03Icon,
} from "@hugeicons/core-free-icons";
import NearbySchools from "../../shared/NearbySchools";
import type { NearbyPlace } from "../../../../api/property/property.api";

export type PropertyAmenity = {
  name: string;
  slug?: string;
  quantity?: number | string | null;
  value_type?: "boolean" | "number";
};

const formatSpecNumber = (
  val: string | number | null | undefined,
  fallback: string = "02",
) => {
  if (val == null || val === "" || val === "0") return fallback;
  if (val === "studio") return "00";
  const cleaned = String(val).replace("_plus", "+");
  return cleaned.length === 1 ? `0${cleaned}` : cleaned;
};

// ─── 1. PROPERTY HEADER (Status Tag + Title + Address + Price + Specs) ───────
export interface PropertyHeaderProps {
  title: string;
  price?: string | null;
  pricingType?: "fixed" | "estimated" | null;
  propertyType?: string | null;
  address?: string | null;
  statusLabel?: string | null;
  isAuction?: boolean;
  beds?: string | number | null;
  baths?: string | number | null;
  car?: string | number | null;
  sqm?: string | number | null;
  carpetArea?: number | null;
  carpetAreaUnit?: "sqm" | "sqft" | null;
  landArea?: number | null;
  landAreaUnit?: "sqm" | "sqft" | null;
  floorAreaUnit?: "sqm" | "sqft" | null;
  rating?: number | null;
  ratingCount?: number | null;
  reviewsCount?: number | null;
  organizationName?: string | null;
}

export const PropertyHeader = ({
  title,
  price,
  pricingType,
  propertyType,
  address,
  statusLabel,
  isAuction,
  baths,
  beds,
  car,
  sqm,
  floorAreaUnit,
}: PropertyHeaderProps) => {
  const displayStatus = statusLabel || (isAuction ? "AUCTION" : "FOR SALE");
  const priceSublabel =
    pricingType === "estimated"
      ? "Guide price"
      : pricingType === "fixed"
        ? "Fixed price"
        : null;
  const unitLabel = floorAreaUnit === "sqft" ? "ft²" : "m²";
  const stats = [
    { icon: BedDoubleIcon, value: formatSpecNumber(beds, "02"), label: "Bedrooms" },
    { icon: Bathtub01Icon, value: formatSpecNumber(baths, "02"), label: "Bathrooms" },
    { icon: Car01Icon, value: formatSpecNumber(car, "02"), label: "Parking" },
    { icon: House01Icon, value: sqm ? `${sqm}${unitLabel}` : "103m²", label: "Size" },
  ];

  return (
    <div className="flex flex-col gap-2.5 w-full font-helvetica">
      <div className="flex flex-wrap items-center gap-2">
        {displayStatus && (
          <span className="inline-flex w-fit items-center px-3 py-1 rounded-full bg-primary-brown text-stone-border text-[12px] sm:text-[0.875rem] font-medium tracking-wide uppercase">
            {displayStatus}
          </span>
        )}
        {propertyType && (
          <span className="inline-flex w-fit items-center px-3 py-1 rounded-full bg-oat-soft border border-champagne text-primary-brown text-[12px] sm:text-[0.875rem] font-medium">
            {propertyType}
          </span>
        )}
      </div>

      <h1 className="text-[24px] sm:text-[1.875rem] font-medium leading-[30px] sm:leading-[36px] tracking-[-0.03em] text-primary-brown">
        {title}
      </h1>

      {address && (
        <p className="flex items-center gap-1.5 text-[13px] text-primary-light-brown lg:hidden">
          <MapPin size={14} className="shrink-0" />
          <span>{address}</span>
        </p>
      )}

      {price && (
        <div className="flex flex-col">
          <p className="text-[20px] sm:text-[1.5rem] font-medium leading-[28px] sm:leading-[32px] tracking-[-0.006em] text-primary-brown lg:text-muted-brown">
            {price}
          </p>
          {priceSublabel && (
            <span className="text-[12px] text-primary-light-brown lg:hidden">{priceSublabel}</span>
          )}
        </div>
      )}

      <div className="grid grid-cols-4 divide-x divide-sand rounded-2xl border border-sand bg-white py-3 mt-1 lg:mt-0 lg:flex lg:flex-wrap lg:items-center lg:gap-x-6 lg:gap-y-2 lg:divide-x-0 lg:rounded-none lg:border-0 lg:bg-transparent lg:py-1 text-primary-brown">
        {stats.map(({ icon, value, label }) => (
          <div
            key={label}
            className="flex flex-col items-center justify-center gap-1 px-1 text-center lg:flex-row lg:gap-2 lg:px-0 lg:text-left"
          >
            <HugeiconsIcon icon={icon} size={18} className="text-primary-brown shrink-0" />
            <div className="flex flex-col leading-tight lg:flex-row lg:items-center lg:gap-1.5">
              <strong className="text-[13px] lg:text-[0.9375rem] font-bold">{value}</strong>
              <span className="text-[11px] text-primary-light-brown lg:text-[0.9375rem] lg:text-primary-brown">
                {label}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── 2. BRIKSY QUICK VIEW ───────────────────────────────────────────────────
export interface QuickViewItem {
  icon?: React.ReactNode;
  title: string;
  description: string;
}

const DEFAULT_QUICK_VIEW: QuickViewItem[] = [
  {
    title: "Family-friendly layout",
    description: "Functional space for modern families",
  },
  {
    title: "Renovated kitchen",
    description: "Modern finishes and quality appliances",
  },
  {
    title: "Walk to transport",
    description: "Easy access to shops and transport",
  },
  {
    title: "North-facing backyard",
    description: "Bright outdoor entertaining space",
  },
];

export const BriksyQuickView = ({
  items = DEFAULT_QUICK_VIEW,
}: {
  items?: QuickViewItem[];
}) => {
  if (!items.length) return null;

  const defaultIcons = [
    <HugeiconsIcon icon={Home03Icon} size={24} className="text-primary-light-brown shrink-0" />,
    <HugeiconsIcon icon={KitchenUtensilsIcon} size={24} className="text-primary-light-brown shrink-0" />,
    <HugeiconsIcon icon={MetroIcon} size={24} className="text-primary-light-brown shrink-0" />,
    <HugeiconsIcon icon={Sun03Icon} size={24} className="text-primary-light-brown shrink-0" />,
  ];

  const gridCols =
    items.length === 1
      ? "grid-cols-1"
      : items.length === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : items.length === 3
          ? "grid-cols-1 sm:grid-cols-3"
          : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4";

  return (
    <div className="flex flex-col gap-2 w-full rounded-2xl bg-primary-bleach p-2 pt-2.5 font-helvetica">
      <h2 className="px-1.5 text-[18px] sm:text-[1.25rem] font-medium leading-[28px] tracking-[-0.005em] text-primary-brown">
        Briksy Quick View
      </h2>
      <div className={`flex flex-col overflow-x-auto no-scrollbar gap-2.5 lg:grid ${gridCols} lg:gap-2 lg:overflow-visible w-full`}>
        {items.map((item, idx) => (
          <div
            key={idx}
            className="min-w-[175px] sm:min-w-[205px] lg:min-w-0 shrink-0 bg-white rounded-[12px] p-3.5 lg:p-4 flex flex-col lg:flex-row items-start gap-2.5"
          >
            <div className="shrink-0 rounded-lg bg-apricot-wash/60 p-1.5 lg:p-0 lg:bg-transparent text-primary-light-brown">
              {item.icon || defaultIcons[idx % defaultIcons.length]}
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <span className="text-[0.875rem] font-medium leading-[20px] text-primary-brown">
                {item.title}
              </span>
              <span className="text-[12.5px] sm:text-[0.875rem] font-normal leading-[18px] sm:leading-[20px] text-primary-light-brown">
                {item.description}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── 3. ABOUT THIS PROPERTY ─────────────────────────────────────────────────
const DEFAULT_ABOUT =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Etiam eu turpis molestie, dictum est a, mattis tellus. Sed dignissim, metus nec fringilla accumsan, risus sem sollicitudin lacus, ut interdum tellus elit sed risus. Maecenas eget condimentum velit, sit amet feugiat lectus. Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos. Praesent auctor purus luctus enim egestas, ac scelerisque ante pulvinar. Donec ut rhoncus ex. Suspendisse ac rhoncus nisl, eu tempor urna. Curabitur vel bibendum lorem. Morbi convallis convallis diam sit amet lacinia. Aliquam in elementum tellus.\n\nCurabitur tempor quis eros tempus lacinia. Nam bibendum pellentesque quam a convallis. Sed ut vulputate nisi. Integer in felis sed leo vestibulum venenatis. Suspendisse quis arcu sem. Aenean feugiat ex eu vestibulum vestibulum. Morbi a eleifend magna. Nam metus lacus, porttitor eu mauris a, blandit ultrices nibh. Mauris sit amet magna non ligula vestibulum eleifend. Nulla varius volutpat turpis sed lacinia. Nam eget mi in purus lobortis eleifend. Sed nec ante dictum sem condimentum ullamcorper quis venenatis nisi. Proin vitae facilisis nisi, ac posuere leo.";

export interface PropertyAboutAndSpecsProps {
  about?: string | null;
}

export const PropertyAboutAndSpecs = ({
  about,
}: PropertyAboutAndSpecsProps) => {
  const [expanded, setExpanded] = useState(false);
  const text =
    about && about.trim() && about.trim() !== "No description provided."
      ? about
      : DEFAULT_ABOUT;

  return (
    <div className="flex flex-col gap-2.5 w-full font-helvetica">
      <h2 className="text-[18px] sm:text-[1.25rem] font-medium leading-[28px] text-primary-brown">
        About this property
      </h2>
      <p
        className={`text-[14.5px] sm:text-[0.875rem] font-normal leading-[24px] sm:leading-[26px] text-primary-brown/90 whitespace-pre-line ${!expanded ? "line-clamp-6" : ""
          }`}
      >
        {text}
      </p>
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-fit flex items-center gap-1.5 text-[14px] font-medium text-muted-brown hover:opacity-80 transition cursor-pointer mt-1"
      >
        <span>{expanded ? "read less" : "read more"}</span>
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""
            }`}
        />
      </button>
    </div>
  );
};

export const PropertyAmenities = ({
  amenities,
  title = "What this place offers",
}: {
  amenities?: PropertyAmenity[];
  title?: string;
}) => {
  const [showAll, setShowAll] = useState(false);
  const items = (amenities ?? [])
    .filter((item) => item.quantity == null || Number(item.quantity) > 0)
    .map((a) => a.name);

  if (!items.length) return null;

  const visible = items.length > 6 && !showAll ? items.slice(0, 6) : items;

  return (
    <div className="flex flex-col gap-3 w-full font-helvetica">
      <h2 className="text-[18px] sm:text-[1.25rem] font-medium leading-[28px] text-primary-brown">
        {title}
      </h2>

      <div className="flex flex-wrap gap-2 sm:gap-3">
        {visible.map((name, idx) => (
          <div
            key={`${name}-${idx}`}
            className="bg-white border border-white-100 rounded-xl px-3.5 py-2 flex items-center gap-2 text-[13px] sm:text-[0.875rem] text-primary-brown shadow-2xs"
          >
            <Check size={14} className="text-muted-brown shrink-0" />
            <span>{name}</span>
          </div>
        ))}
      </div>

      {items.length > 6 && (
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="w-full lg:w-fit rounded-xl border border-sand bg-white px-4 py-2.5 text-[13px] font-medium text-primary-brown hover:bg-white-50 transition cursor-pointer"
        >
          {showAll ? "Show fewer features" : `Show all ${items.length} features`}
        </button>
      )}
    </div>
  );
};

// ─── 5. WHERE YOU'LL BE (Map + Nearby) ──────────────────────────────────────
export interface PropertyMapProps {
  mapSrc?: string | null;
  address?: string | null;
  nearby?: boolean;
  showNearby?: boolean;
  nearbyPlaces?: NearbyPlace[];
}

export const PropertyMap = ({
  mapSrc,
  address,
  nearby = true,
  showNearby = true,
  nearbyPlaces = [],
}: PropertyMapProps) => {
  if (!mapSrc) return null;

  const displayNearby = nearby && showNearby;

  return (
    <div className="flex flex-col gap-8 w-full font-helvetica">
      <div className="flex flex-col gap-3 w-full">
        <h2 className="text-[18px] sm:text-[1.25rem] font-medium leading-[28px] text-primary-brown">
          Location
        </h2>
        <div className="w-full h-[220px] sm:h-[321px] rounded-xl overflow-hidden border border-sand bg-cream">
          <iframe
            title="Property location map"
            src={mapSrc}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        {address && (
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-[13px] text-primary-light-brown truncate">{address}</span>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-sand bg-white px-3 py-1.5 text-[12px] font-medium text-primary-brown hover:bg-white-50 transition"
            >
              <Navigation size={13} />
              <span>Directions</span>
            </a>
          </div>
        )}
      </div>

      {displayNearby && <NearbySchools title="Nearby places" places={nearbyPlaces} />}
    </div>
  );
};
