import { Link } from "react-router-dom";
import { ArrowRight, Bath, BedDouble, CarFront, House, MapPin, Star, X } from "lucide-react";
import type { Property } from "../../types/property";
import type { Builder } from "../../types/builder";
import type { Trader } from "../../types/trader";
import { SafeImage } from "../custom/SafeImage";
import FavoriteButton from "../custom/FavoriteButton";
import { propertyStatusLabel } from "../../utils/propertyStatus";
import { formatPropertyPrice } from "../../utils/propertyPrice";

export function MapPropertyCard({
  item,
  onClose,
}: {
  item: Property;
  onClose?: () => void;
}) {
  const targetUrl = item.isAuction ? `/auction/${item.id}` : `/property/${item.id}`;
  const badgeText = item.isAuction
    ? "Auction"
    : propertyStatusLabel(item.purpose, item.transactionStatus, item.badge) || "Open Home";

  const priceDisplay = formatPropertyPrice({
    pricing_type: item.pricingType,
    price: item.price,
    price_min: item.priceMin,
    price_max: item.priceMax,
  });

  const specs = [
    { Icon: BedDouble, value: item.beds },
    { Icon: Bath, value: item.baths },
    { Icon: CarFront, value: item.cars },
  ].filter((spec) => spec.value != null && spec.value > 0);

  return (
    <Link
      to={targetUrl}
      className="group flex items-stretch gap-3 rounded-2xl border border-sand bg-white p-2.5 font-helvetica text-primary-brown shadow-xs transition-all duration-200 hover:border-primary-brown hover:shadow-sm"
    >
      <div className="relative w-[124px] sm:w-[148px] shrink-0 overflow-hidden rounded-xl bg-oat">
        <SafeImage
          loading="lazy"
          src={item.image}
          alt={item.title}
          className="h-full min-h-[116px] w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {badgeText && (
          <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-medium text-primary-brown shadow-xs">
            {badgeText}
          </span>
        )}
        {item.isBriksyExclusive && (
          <span className="absolute bottom-2 left-2 rounded-full bg-primary-brown px-2 py-0.5 text-[9px] font-semibold tracking-wide text-white shadow-sm">
            Briksy Exclusive
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold leading-tight text-primary-brown">
                {priceDisplay}
              </p>
              {item.propertyType && (
                <p className="truncate text-[11px] text-muted-brown">{item.propertyType}</p>
              )}
            </div>
            <div
              className="flex shrink-0 items-center gap-1"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <FavoriteButton
                initialIsFavourite={item.isFavourite}
                targetId={item.id}
                targetType="property"
                variant="icon-only"
                iconSize={13}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-cream transition-colors hover:bg-sand"
              />
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close property details"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-cream text-primary-brown transition-colors hover:bg-sand"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <h3 className="truncate text-[13px] font-medium text-primary-brown">
            {item.title || "Untitled property"}
          </h3>

          <div className="flex items-center gap-1 text-[11px] text-primary-light-brown">
            <MapPin size={12} className="shrink-0 text-camel" />
            <span className="truncate">{item.location || item.address || "Australia"}</span>
          </div>

          {(specs.length > 0 || (item.sqm != null && item.sqm > 0)) && (
            <div className="flex items-center gap-2.5 pt-0.5 text-[11px] text-primary-brown/85">
              {specs.map(({ Icon, value }, index) => (
                <span key={index} className="inline-flex items-center gap-1">
                  <Icon size={13} className="text-muted-brown" />
                  <span>{value}</span>
                </span>
              ))}
              {item.sqm != null && item.sqm > 0 && (
                <span className="inline-flex items-center gap-1 truncate">
                  <House size={13} className="shrink-0 text-muted-brown" />
                  <span className="truncate">
                    {item.sqm} {item.areaUnit || "sqm"}
                  </span>
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 border-t border-surface-linen pt-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <SafeImage
              loading="lazy"
              size="small"
              src={item.posterAvatar}
              alt={item.posterName || "Briksy"}
              className="h-5 w-5 shrink-0 rounded-full object-cover"
            />
            <span className="truncate text-[11px] text-primary-light-brown">
              {item.posterName || "Briksy"}
            </span>
          </div>
          <ArrowRight
            size={14}
            className="shrink-0 text-muted-brown transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </div>
      </div>
    </Link>
  );
}

export function MapOrganizationCard({
  item,
  kind,
}: {
  item: Builder | Trader;
  kind: "builder" | "trader";
}) {
  const targetUrl =
    kind === "trader"
      ? `/service/${item.id}`
      : `/${item.profileType === "agent" ? "agent" : "builder"}/${item.id}`;
  const favoriteType = kind === "trader" ? "service" : "organization";
  const subtitle =
    item.tagLine ||
    ("role" in item && item.role) ||
    (item.profileType === "agent" ? "Real Estate Agent" : "Licensed Builder");
  const ratingText = item.rating > 0 ? Number(item.rating).toFixed(1) : "New";

  return (
    <Link
      to={targetUrl}
      className="group flex items-stretch gap-3 rounded-2xl border border-sand bg-white p-2.5 font-helvetica text-primary-brown shadow-xs transition-all duration-200 hover:border-primary-brown hover:shadow-sm"
    >
      <div className="relative w-[112px] sm:w-[132px] shrink-0 overflow-hidden rounded-xl bg-oat">
        <SafeImage
          loading="lazy"
          src={item.bannerImage || item.avatar}
          alt={item.name}
          className="h-full min-h-[104px] w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-[14px] font-semibold text-primary-brown">{item.name}</h3>
            <div
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <FavoriteButton
                initialIsFavourite={Boolean(item.isFavourite)}
                targetId={item.favoriteId || item.id}
                targetType={favoriteType}
                variant="icon-only"
                iconSize={13}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cream transition-colors hover:bg-sand"
              />
            </div>
          </div>

          <p className="truncate text-[12px] text-primary-light-brown">{subtitle}</p>

          <div className="flex items-center gap-1 text-[11px] text-muted-brown">
            <MapPin size={12} className="shrink-0 text-camel" />
            <span className="truncate">{item.location || "Australia"}</span>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 border-t border-surface-linen pt-1.5 text-[11px]">
          <div className="flex items-center gap-1 text-primary-brown">
            <Star size={12} className="fill-rating text-rating" />
            <span className="font-medium">{ratingText}</span>
            {item.reviews > 0 && <span className="text-muted-brown">({item.reviews})</span>}
          </div>
          <ArrowRight
            size={14}
            className="shrink-0 text-muted-brown transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </div>
      </div>
    </Link>
  );
}
