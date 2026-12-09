import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { Property } from "../../../types/property";
import FavoriteButton from "../../custom/FavoriteButton";
import { SafeImage } from "../../custom/SafeImage";
import { propertyStatusLabel } from "../../../utils/propertyStatus";
import { formatPropertyPrice } from "../../../utils/propertyPrice";

type Props = {
  item: Property;
  targetUrl?: string;
};

const PropertyGridCard = ({ item, targetUrl: suppliedTargetUrl }: Props) => {
  const location = useLocation();
  const isAuction =
    location.pathname.includes("/auction") ||
    new URLSearchParams(location.search).get("type") === "auction" ||
    item.purpose?.toUpperCase() === "AUCTION" ||
    item.propertyCategory === "auction";

  const targetUrl =
    suppliedTargetUrl || (isAuction ? `/auction/${item.id}` : `/property/${item.id}`);

  const truncateText = (text: string | null | undefined, maxLength = 30) => {
    const safeText = text ?? "Untitled property";
    return safeText.length > maxLength ? `${safeText.slice(0, maxLength)}...` : safeText;
  };

  return (
    <Link
      to={targetUrl}
      className="mx-auto flex h-[21rem] w-[15rem] flex-col overflow-hidden rounded-3xl border border-[#EBEBEB] bg-white text-left text-primary-brown transition-colors duration-200 hover:border-primary md:h-[24.5rem] md:w-[17.5rem] lg:h-[28rem] lg:w-[19.6667rem]"
    >
      {/* Image & Overlays */}
      <div className="relative h-[43%] shrink-0 overflow-hidden md:h-[44%] lg:h-[45%]">
        <SafeImage
          loading="lazy"
          src={item.image}
          alt={item.title}
          className="h-full w-full object-cover"
        />

        {item.isBriksyExclusive && (
          <span className="absolute right-2.5 top-2.5 z-10 rounded-full bg-[#342511] px-2 py-0.5 text-[0.6rem] font-semibold tracking-wide text-white shadow-md md:right-3 md:top-3 md:px-2.5 md:text-[0.65rem] lg:px-3 lg:py-1 lg:text-[0.7rem]">
            Briksy Exclusive
          </span>
        )}

        {(item.purpose || item.badge || item.isAuction) && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/60 px-2 py-0.5 text-[0.625rem] font-medium backdrop-blur-[2px] md:left-3 md:top-3 md:px-2.5 md:py-1 md:text-[0.6875rem] lg:px-3 lg:text-[0.75rem]">
            {item.isAuction
              ? "Auction"
              : propertyStatusLabel(item.purpose, item.transactionStatus, item.badge)}
          </span>
        )}

        <FavoriteButton
          initialIsFavourite={item.isFavourite}
          targetId={item.id}
          targetType="property"
          className={`absolute right-2.5 md:right-3.5 lg:right-4 ${item.isBriksyExclusive
              ? "top-9 md:top-10 lg:top-12"
              : "top-2.5 md:top-3"
            }`}
          variant="overlay"
        />
      </div>

      {/* Body */}
      <div className="flex min-h-0 flex-1 flex-col p-3 md:p-3.5 lg:p-4">
        <h3 className="line-clamp-2 text-[0.8125rem] font-medium leading-[1.3] md:text-[0.875rem] lg:text-[1rem]">
          {truncateText(item.title, 30)}
        </h3>

        {item.propertyType && (
          <p className="mt-0.5 text-[0.6875rem] text-primary-light-brown md:mt-1 md:text-xs">
            {item.propertyType}
          </p>
        )}

        <p className="mt-1.5 text-[0.875rem] font-semibold md:mt-2 md:text-[0.9375rem] lg:text-[1rem]">
          {formatPropertyPrice({
            pricing_type: item.pricingType,
            price: item.price,
            price_min: item.priceMin,
            price_max: item.priceMax,
          })}
        </p>

        <p className="mt-1 truncate text-[0.75rem] text-primary-brown md:text-[0.8125rem] lg:text-[0.875rem]">
          {item.beds || "—"} Bed&nbsp;&nbsp;•&nbsp;&nbsp;{item.baths || "—"} Bath&nbsp;&nbsp;•&nbsp;&nbsp;{item.sqm || "—"} sqm
        </p>

        {/* Footer */}
        <div className="mt-auto">
          <div className="w-full border-t border-primary-light-brown/70" />

          <div className="mt-2 flex w-full items-center justify-between gap-1.5 md:mt-2.5 md:gap-2 lg:mt-3">
            <div className="flex min-w-0 items-center gap-1.5 md:gap-2">
              <SafeImage
                loading="lazy"
                src={item.posterAvatar}
                alt={item.posterName}
                className="h-5 w-5 shrink-0 rounded-full object-cover md:h-6 md:w-6 lg:h-7 lg:w-7"
              />
              <span className="min-w-0 truncate text-[0.75rem] md:text-[0.8125rem] lg:text-[0.875rem]">
                Listed by <span>{item.posterName}</span>
              </span>
            </div>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-primary-light-brown/70 md:h-4 md:w-4 lg:h-[18px] lg:w-[18px]" />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default PropertyGridCard;