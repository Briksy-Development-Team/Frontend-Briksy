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
      className="flex flex-col w-[19.4375rem] h-[28rem] pb-[6px] rounded-[20px] border border-[#EBEBEB]
       transition-colors duration-200 overflow-hidden mx-auto text-primary-brown bg-white hover:border-primary"
    >
      <div className="relative h-[35%] shrink-0 bg-[#bed6d7] rounded-t-[20px] overflow-hidden">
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
          className="absolute right-3 top-4"
          variant="overlay"
        />
      </div>

      <div className="relative -mt-9 flex w-fit flex-col items-center pl-8 shrink-0">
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

      <div className="relative flex flex-1 min-h-0 flex-col px-4">
        <div className="mt-3">
          <h3 className="text-[0.875rem] leading-6  text-primary-brown">
            {truncateText(item.name, 30)}
          </h3>

          <div className="mt-1.5 flex items-center gap-1">
            <MapPin size={18} className="text-primary-brown" />
            <p className="text-[0.875rem] leading-6 text-primary-brown">
              {truncateText(item.location, 30)}
            </p>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-1">
            {item.tags.slice(0, 4).map((tag, index) => (
              <span
                key={index}
                className="rounded-[14px] border border-white/50 bg-[#ede8e4] text-[#222] px-[10.5px] py-[4px] text-[0.75rem] leading-[1.5]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-auto py-2">
          <div className="h-px bg-[#ede8e4]" />

          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Star size={18} className="fill-[#FF8200] -mt-1 text-[#FF8200]" />
              <span className="text-[1rem] leading-6  text-primary-brown">
                {item.rating}
              </span>
              <span className="text-[1rem] leading-6 text-primary-brown">
                ({item.reviews.toLocaleString()} reviews)
              </span>
            </div>

            <ArrowRight size={20} className="text-primary-light-brown/70" />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default BuilderGridCard;
