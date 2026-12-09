import { Link } from "react-router-dom";
import { MapPin, Star, ArrowRight } from "lucide-react";
import type { Trader } from "../../../types/trader";
import FavoriteButton from "../../custom/FavoriteButton";
import Approves from "../../../assets/logo/apprrove.svg";
import { SafeImage } from "../../custom/SafeImage";

type Props = {
  item: Trader;
};

const TraderGridCard = ({ item }: Props) => {
  const truncateText = (text: string | null | undefined, maxLength = 30) => {
    const safeText = text ?? "Briksy professional";
    return safeText.length > maxLength ? `${safeText.slice(0, maxLength)}...` : safeText;
  };

  return (
    <Link
      to={`/service/${item.id}`}
      className="relative mx-auto flex h-[21rem] w-[15rem] flex-col overflow-hidden rounded-[20px] border border-[#EBEBEB] bg-white pb-[6px] text-primary-brown transition-colors duration-200 hover:border-primary md:h-[24.5rem] md:w-[17.5rem] lg:h-[28rem] lg:w-[19.6667rem]"
    >
      {/* Banner */}
      <div className="relative -mb-7 h-[34%] shrink-0 overflow-hidden rounded-t-[20px] bg-[#bed6d7] md:-mb-8 lg:-mb-9 lg:h-[35%]">
        <SafeImage
          loading="lazy"
          src={item.bannerImage}
          alt={item.name}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {item.isBriksyExclusive && (
          <span className="absolute right-2.5 top-2.5 z-10 rounded-full bg-[#342511] px-2 py-0.5 text-[0.6rem] font-semibold tracking-wide text-white shadow-md md:right-3 md:top-3 md:px-2.5 md:text-[0.65rem] lg:px-3 lg:py-1 lg:text-[0.7rem]">
            Briksy Exclusive
          </span>
        )}

        <FavoriteButton
          initialIsFavourite={item.isFavourite}
          targetId={item.favoriteId}
          targetType="organization"
          className={`absolute right-2.5 md:right-3.5 lg:right-4 ${item.isBriksyExclusive
              ? "top-9 md:top-10 lg:top-12"
              : "top-2.5 md:top-3"
            }`}
          variant="overlay"
        />
      </div>

      {/* Avatar, Verified Badge & Rating Row */}
      <div className="relative flex shrink-0 items-end justify-between px-3 md:px-3.5 lg:px-4">
        <div className="flex w-fit flex-col items-center">
          <SafeImage
            loading="lazy"
            src={item.avatar}
            alt={item.name}
            className="-mb-4 h-[54px] w-[54px] rounded-full object-cover md:-mb-5 md:h-[66px] md:w-[66px] lg:-mb-6 lg:h-[78px] lg:w-[78px]"
          />
          <div className="relative h-6 w-6 overflow-hidden rounded-full border border-[#f8f4ee] bg-[#e2cbb3] md:h-7 md:w-7 lg:h-8 lg:w-8">
            <img
              loading="lazy"
              src={Approves}
              alt="Verified"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="flex items-center gap-1 md:gap-1.5">
          <Star className="-mt-0.5 h-3.5 w-3.5 shrink-0 fill-[#FF8200] text-[#FF8200] md:h-4 md:w-4" />
          <span className="text-[0.75rem] font-medium leading-5 text-primary-brown md:text-[0.8125rem] lg:text-[0.875rem] lg:leading-6">
            {item.rating}
          </span>
          <span className="text-[0.7rem] leading-5 text-primary-brown md:text-[0.8125rem] lg:text-[0.875rem] lg:leading-6">
            ({item.reviews.toLocaleString()})
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex min-h-0 flex-1 flex-col px-3 md:px-3.5 lg:px-4">
        <div className="mt-1.5 md:mt-2">
          <h3 className="truncate text-[0.8125rem] font-medium leading-5 text-primary-brown md:text-[0.875rem] md:leading-6 lg:text-[1rem]">
            {truncateText(item.name, 30)}
          </h3>

          {item.tagLine && (
            <p className="mt-1 truncate text-[0.75rem] leading-4 tracking-[0.02em] text-primary-brown md:mt-1.5 md:text-[0.8125rem] md:leading-5 md:tracking-[0.03em] lg:text-[0.875rem]">
              {item.tagLine}
            </p>
          )}

          <div className="mt-1 flex items-center gap-1 md:mt-1.5 md:gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary-brown md:h-4 md:w-4 lg:h-[18px] lg:w-[18px]" />
            <p className="truncate text-[0.75rem] leading-4 tracking-[0.02em] text-primary-brown md:text-[0.8125rem] md:leading-5 md:tracking-[0.03em] lg:text-[0.875rem]">
              {truncateText(item.location, 30)}
            </p>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-1 md:mt-2 md:gap-1.5">
            {item.tags.slice(0, 4).map((tag, index) => (
              <span
                key={index}
                className="flex h-[20px] items-center rounded-[14px] border border-white/50 bg-[#ede8e4] px-[6px] text-[0.625rem] leading-[1.4] text-[#222] md:h-[23px] md:px-[8px] md:text-[0.6875rem] lg:h-[26px] lg:px-[10.5px] lg:text-[0.75rem] lg:leading-[1.5]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-auto flex flex-col py-1.5 md:py-2">
          <div className="mb-1.5 h-px w-full bg-[#ede8e4] md:mb-2" />
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[0.8125rem] font-medium leading-5 text-primary-brown md:text-[0.875rem] lg:text-[1rem] lg:leading-6">
              View Profile
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-primary-brown md:h-[18px] md:w-[18px] lg:h-5 lg:w-5" />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TraderGridCard;