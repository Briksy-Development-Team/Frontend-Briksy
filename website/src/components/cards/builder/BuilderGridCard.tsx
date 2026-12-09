import { Link } from "react-router-dom";
import { MapPin, Star, ArrowRight } from "lucide-react";
import type { Builder } from "../../../types/builder";
import FavoriteButton from "../../custom/FavoriteButton";
import Approves from "../../../assets/logo/apprrove.svg";
import { SafeImage } from "../../custom/SafeImage";

type Props = {
  item: Builder;
};

const BuilderGridCard = ({ item }: Props) => {
  const truncateText = (text: string | null | undefined, maxLength = 30) => {
    const safeText = text ?? "Briksy builder";
    return safeText.length > maxLength ? `${safeText.slice(0, maxLength)}...` : safeText;
  };

  return (
    <Link
      to={`/${item.profileType === "agent" ? "agent" : "builder"}/${item.id}`}
      className="mx-auto flex h-[21rem] w-[15rem] flex-col overflow-hidden rounded-[20px] border border-[#EBEBEB] bg-white pb-[6px] text-primary-brown transition-colors duration-200 hover:border-primary md:h-[24.5rem] md:w-[17.5rem] lg:h-[28rem] lg:w-[19.6667rem]"
    >
      {/* Banner */}
      <div className="relative h-[34%] shrink-0 overflow-hidden rounded-t-[20px] bg-[#bed6d7] lg:h-[35%]">
        <SafeImage
          loading="lazy"
          src={item.bannerImage}
          alt={item.name}
          className="h-full w-full object-cover"
        />

        <FavoriteButton
          initialIsFavourite={item.isFavourite}
          targetId={item.favoriteId}
          targetType="organization"
          className="absolute right-2.5 top-3 md:right-3 md:top-3.5 lg:top-4"
          variant="overlay"
        />
      </div>

      {/* Avatar & Verified Badge */}
      <div className="relative -mt-7 flex w-fit shrink-0 flex-col items-center pl-4 md:-mt-8 md:pl-6 lg:-mt-9 lg:pl-8">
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

      {/* Body */}
      <div className="relative flex min-h-0 flex-1 flex-col px-3 md:px-3.5 lg:px-4">
        <div className="mt-2 md:mt-2.5 lg:mt-3">
          <h3 className="truncate text-[0.8125rem] font-medium leading-5 text-primary-brown md:text-[0.875rem] md:leading-6 lg:text-[1rem]">
            {truncateText(item.name, 30)}
          </h3>

          <div className="mt-1 flex items-center gap-1 md:mt-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary-brown md:h-4 md:w-4 lg:h-[18px] lg:w-[18px]" />
            <p className="truncate text-[0.75rem] leading-5 text-primary-brown md:text-[0.8125rem] lg:text-[0.875rem] lg:leading-6">
              {truncateText(item.location, 30)}
            </p>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-1 md:mt-2">
            {item.tags.slice(0, 4).map((tag, index) => (
              <span
                key={index}
                className="rounded-[14px] border border-white/50 bg-[#ede8e4] px-[6px] py-[2px] text-[0.625rem] leading-[1.4] text-[#222] md:px-[8px] md:py-[3px] md:text-[0.6875rem] lg:px-[10.5px] lg:py-[4px] lg:text-[0.75rem] lg:leading-[1.5]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-auto py-1.5 md:py-2">
          <div className="h-px bg-[#ede8e4]" />

          <div className="mt-1.5 flex items-center justify-between md:mt-2">
            <div className="flex items-center gap-1 md:gap-1.5">
              <Star className="-mt-0.5 h-3.5 w-3.5 shrink-0 fill-[#FF8200] text-[#FF8200] md:h-4 md:w-4 lg:h-[18px] lg:w-[18px]" />
              <span className="text-[0.75rem] font-medium leading-5 text-primary-brown md:text-[0.875rem] lg:text-[1rem] lg:leading-6">
                {item.rating}
              </span>
              <span className="text-[0.7rem] leading-5 text-primary-brown md:text-[0.8125rem] lg:text-[1rem] lg:leading-6">
                ({item.reviews.toLocaleString()} reviews)
              </span>
            </div>

            <ArrowRight className="h-4 w-4 shrink-0 text-primary-light-brown/70 md:h-[18px] md:w-[18px] lg:h-5 lg:w-5" />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default BuilderGridCard;