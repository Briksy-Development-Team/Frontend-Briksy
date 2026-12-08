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
      className="flex flex-col relative rounded-[20px] w-[19.4375rem] h-[28rem] pb-[6px] border border-[#EBEBEB] transition-colors duration-200 overflow-hidden
       mx-auto text-primary-brown bg-white hover:border-primary"
    >
      <div className="relative h-[35%] shrink-0 bg-[#bed6d7] rounded-t-[20px] overflow-hidden mb-[-36px]">
        <SafeImage
          loading="lazy"
          src={item.bannerImage}
          alt={item.name}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {item.isBriksyExclusive && (
          <span className="absolute right-3 top-3 z-10 rounded-full bg-[#342511] px-3 py-1 text-[0.7rem] font-semibold tracking-wide text-white shadow-md">
            Briksy Exclusive
          </span>
        )}

        <FavoriteButton
          initialIsFavourite={item.isFavourite}
          targetId={item.favoriteId}
          targetType="organization"
          className={`absolute right-4 ${item.isBriksyExclusive ? "top-12" : "top-3"}`}
          variant="overlay"
        />
      </div>

      <div className="relative flex shrink-0 items-end justify-between px-4">
        <div className="flex w-fit flex-col items-center">
          <SafeImage
            loading="lazy"
            src={item.avatar}
            alt={item.name}
            className="mb-[-24px] h-[78px] w-[78px] rounded-full object-cover"
          />
          <div className="relative h-8 w-8 rounded-full border border-[#f8f4ee] bg-[#e2cbb3] overflow-hidden">
            <img
              loading="lazy"
              src={Approves}
              alt="Verified"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="flex items-center  gap-1.5">
          <Star size={16} className="fill-[#FF8200] -mt-1  text-[#FF8200]" />
          <span className="text-[0.875rem] leading-6   text-primary-brown">
            {item.rating}
          </span>
          <span className="text-[0.875rem] leading-6 text-primary-brown">
            ( {item.reviews.toLocaleString()} )
          </span>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 flex-col px-4">
        <div className="mt-1.5">
          <h3 className="text-[0.875rem] leading-6  text-primary-brown">
            {truncateText(item.name , 30)}
          </h3>

          {item.tagLine && (
            <p className="mt-1.5 text-[0.875rem] leading-5 tracking-[0.03em] text-primary-brown">
              {item.tagLine}
            </p>
          )}

          <div className="mt-1.5 flex items-center gap-1.5">
            <MapPin size={18} className="text-primary-brown" />
            <p className="text-[0.875rem] leading-5 tracking-[0.03em] text-primary-brown">
              {truncateText(item.location  , 30)}
            </p>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {item.tags.slice(0, 4).map((tag, index) => (
              <span
                key={index}
                className="flex h-[26px] items-center rounded-[14px] border border-white/50 bg-[#ede8e4] px-[10.5px] py-[6.5px]
                 text-[0.75rem] leading-[1.5] text-[#222]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-auto flex flex-col   py-2">
          <div className="mb-2 h-px w-full bg-[#ede8e4]" />
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[1rem] leading-6 text-primary-brown">
              View Profile
            </span>
            <ArrowRight size={20} className="text-primary-brown" />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TraderGridCard;
