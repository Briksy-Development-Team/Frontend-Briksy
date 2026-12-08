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
}

const PropertyGridCard = ({ item, targetUrl: suppliedTargetUrl }: Props) => {
  const location = useLocation();
  const isAuction =
    location.pathname.includes("/auction") ||
    new URLSearchParams(location.search).get("type") === "auction" ||
    item.purpose?.toUpperCase() === "AUCTION" ||
    item.propertyCategory === "auction";

  const targetUrl = suppliedTargetUrl || (isAuction ? `/auction/${item.id}` : `/property/${item.id}`);

  const truncateText = (text: string | null | undefined, maxLength = 30) => {
    const safeText = text ?? "Untitled property";
    return safeText.length > maxLength ? `${safeText.slice(0, maxLength)}...` : safeText;
  };
  return (
    <>
    <Link
      to={targetUrl}
      className="flex h-[28rem] w-[19.6667rem] flex-col border border-[#EBEBEB] transition-colors duration-200 overflow-hidden rounded-3xl bg-white text-left text-primary-brown mx-auto hover:border-primary"
    >
      <div className="relative h-[60%] shrink-0 overflow-hidden">
        <SafeImage
          loading="lazy"
          src={item.image}
          alt={item.title}
          className="h-full w-full object-cover"
        />

        {item.isBriksyExclusive && (
          <span className="absolute right-3 top-3 z-10 rounded-full bg-[#342511] px-3 py-1 text-[0.7rem] font-semibold tracking-wide text-white shadow-md">
            Briksy Exclusive
          </span>
        )}

          {(item.purpose || item.badge || item.isAuction) && (
            <span className="absolute left-3 top-3 rounded-full bg-white/60 px-3 py-1 text-[0.75rem] font-medium">
            {item.isAuction ? "Auction" : propertyStatusLabel(item.purpose, item.transactionStatus, item.badge)}
            </span>
          )}

        <FavoriteButton
          initialIsFavourite={item.isFavourite}
          targetId={item.id}
          targetType="property"
          className={`absolute right-4 ${item.isBriksyExclusive ? "top-12" : "top-3"}`}
          variant="overlay"
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-[0.875rem]  leading-[1.3] lg:text-[0.875rem]">
            {truncateText(item.title, 30)}
        </h3>

        {item.propertyType && <p className="mt-1 text-xs text-primary-light-brown">{item.propertyType}</p>}

        <p className="mt-2 text-[1rem] ">
          {formatPropertyPrice({ pricing_type: item.pricingType, price: item.price, price_min: item.priceMin, price_max: item.priceMax })}
        </p>

        <p className="mt-1 truncate text-[0.875rem] text-primary-brown">
          {item.beds || "—"} Bed&nbsp;&nbsp;•&nbsp;&nbsp;{item.baths || "—"} Bath&nbsp;&nbsp;•&nbsp;&nbsp;{item.sqm || "—"} sqm
        </p>

        <div className="mt-auto">
          <div className="w-full border-t border-primary-light-brown/70" />

          <div className="mt-3 flex w-full items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <SafeImage
                loading="lazy"
                src={item.posterAvatar}
                alt={item.posterName}
                className="h-7 w-7 shrink-0 rounded-full object-cover"
              />
              <span className="min-w-0 truncate text-[0.875rem]">
                Listed by <span className="">{item.posterName}</span>
              </span>
            </div>
            <ArrowRight size={18} className="shrink-0 text-primary-light-brown/70" />
          </div>
        </div>
      </div>
    </Link>
    </>
  );
};

export default PropertyGridCard;
