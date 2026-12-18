import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  BedDouble,
  Bath,
  CarFront,
  House,
  MapPin,
} from "lucide-react";
import type { Property } from "../../../types/property";
import FavoriteButton from "../../custom/FavoriteButton";
import { SafeImage } from "../../custom/SafeImage";
import { propertyStatusLabel } from "../../../utils/propertyStatus";
import { formatPropertyPrice } from "../../../utils/propertyPrice";
import Exclusive from "../../../assets/icons/exclusive.svg"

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
    suppliedTargetUrl ||
    (isAuction ? `/auction/${item.id}` : `/property/${item.id}`);

  const propertyLocation =
    item.location || item.address || "Location unavailable";

  const features = [
    { Icon: Bath, value: item.baths, label: "Bath" },
    { Icon: BedDouble, value: item.beds, label: "Bed" },
    { Icon: CarFront, value: item.cars, label: "Parking" },
  ];

  return (
    <Link
      to={targetUrl}
      className="relative mx-auto flex h-[21rem] w-[15rem] flex-col overflow-hidden rounded-[28px] bg-white text-left text-primary transition-shadow duration-200 border border-[#EBEBEB] hover:border-primary 
       md:h-[22rem] md:w-[17.5rem] lg:h-[23rem] lg:w-[19.6667rem]"
    >
      <div className="relative h-[43%] shrink-0 md:h-[44%] lg:h-[50%]">
        <div className="absolute inset-0 overflow-hidden rounded-t-[28px]">
          <SafeImage
            loading="lazy"
            src={item.image}
            alt={item.title}
            className="h-full w-full object-cover"
          />

          {(item.purpose || item.badge || item.isAuction) && (
            <span className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/80 px-3 py-1 text-[11px] font-medium text-[#222] backdrop-blur-sm md:text-xs">
              {item.isAuction
                ? "Auction"
                : propertyStatusLabel(
                  item.purpose,
                  item.transactionStatus,
                  item.badge,
                )}
            </span>
          )}

          <FavoriteButton
            initialIsFavourite={item.isFavourite}
            targetId={item.id}
            targetType="property"
            className="absolute right-3 top-3"
            variant="overlay"
          />
        </div>

        {item.isBriksyExclusive && (
          <div className="absolute bottom-0 left-2/3 z-20 flex -translate-x-1/2 translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#EBEBEB] bg-white px-3 py-1.5 text-primary-brown shadow-[0_2px_8px_rgba(0,0,0,0.10)]">
            <img
              loading="lazy"
              decoding="async"
              src={Exclusive}
              alt=""
              aria-hidden="true"
              className="h-5 w-5 shrink-0 object-contain"
            />
            <span className="text-xs font-medium tracking-tight">
              Briksy Exclusive
            </span>
          </div>
        )}
      </div>

      <div
        className={`flex min-h-0 flex-1 flex-col px-3 pb-3 md:px-3.5 md:pb-3.5 lg:px-5 lg:pb-4 ${item.isBriksyExclusive ? "pt-8 md:pt-6" : "pt-3 md:pt-3.5 lg:pt-4"
          }`}
      >
        <p className="truncate text-[1.125rem] font-medium tracking-tight md:text-xl lg:text-[1.3rem]">
          {formatPropertyPrice({
            pricing_type: item.pricingType,
            price: item.price,
            price_min: item.priceMin,
            price_max: item.priceMax,
          })}
        </p>
        {item.propertyType && (
          <p className="mt-1 truncate text-[0.6875rem] text-[#8B6F54] md:text-xs">
            {item.propertyType}
          </p>
        )}

        <div className="mt-2 flex min-w-0 items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0 text-[#BF9F7D]" />
          <span className="truncate text-[0.8125rem] md:text-sm ">
            {propertyLocation}
          </span>
        </div>

        <div className="mt-2 flex items-center gap-2 overflow-hidden whitespace-nowrap md:gap-1">
          {features.map(({ Icon, value, label }) =>
            value != null ? (
              <div key={label} className="flex shrink-0 items-center gap-1.5">
                <Icon className="h-3 w-3 text-primary-brown md:h-[18px] md:w-[18px]" />
                <span className="text-xs md:text-sm">{value}</span>
                <span className="text-[#BF9F7D]">·</span>
              </div>
            ) : null,
          )}

          {item.sqm != null && (
            <div className="flex min-w-0 items-center gap-1.5">
              <House className="h-5 w-5 shrink-0 text-primary-brown md:h-[18px] md:w-[18]" />
              <span className="truncate text-xs ">
                {item.sqm} {item.areaUnit || "sqm"}
              </span>
            </div>
          )}
        </div>

        <div className="mt-auto">
          <div className="mt-2 border-t border-[#EDE8E1]" />

          <div className="mt-2 flex min-w-0 items-center justify-between gap-2 md:mt-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <SafeImage
                loading="lazy"
                size="small"
                src={item.posterAvatar}
                alt={item.posterName}
                className="h-6 w-6 shrink-0 rounded-full object-cover md:h-7 md:w-7"
              />

              <span className="truncate text-xs md:text-sm lg:text-base">
                Listed by {item.posterName}
              </span>
            </div>

            <ArrowRight className="h-4 w-4 shrink-0 text-[#8B6F54] md:h-5 md:w-5" />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default PropertyGridCard;
