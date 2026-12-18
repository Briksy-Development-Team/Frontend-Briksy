import { Link } from "react-router-dom";
import { MapPin, Star, ArrowRight } from "lucide-react";
import type { Trader } from "../../types/trader";
import type { Builder } from "../../types/builder";
import FavoriteButton from "../custom/FavoriteButton";
import Approves from "../../assets/logo/apprrove.svg";
import Exclusive from "../../assets/icons/exclusive.svg";
import { SafeImage } from "../custom/SafeImage";

type Props = {
  item: Trader | Builder;
};

const ProfileGridCard = ({ item }: Props) => {
  const targetUrl =
    item.profileType === "builder" || item.profileType === "agent"
      ? `/${item.profileType}/${item.id}`
      : `/service/${item.id}`;

  const truncateText = (text: string | null | undefined, maxLength = 30) => {
    const safeText = text ?? "Briksy professional";
    return safeText.length > maxLength ? `${safeText.slice(0, maxLength)}...` : safeText;
  };

  const hasOrg = Boolean(item.organizationName);
  const visibleTags = (item.tags ?? []).slice(0, hasOrg ? 2 : 4);

  return (
    <Link
      to={targetUrl}
      className="relative mx-auto flex h-[21rem] w-[15rem] flex-col overflow-hidden rounded-[28px] border border-[#EBEBEB] bg-white pb-2 text-left text-primary-brown transition-colors duration-200 hover:border-primary md:h-[22rem] md:w-[17.5rem] lg:h-[23rem] lg:w-[19.6667rem]"
    >
      <div className="relative h-[43%] shrink-0 md:h-[45%]">
        <div className="absolute inset-0 overflow-hidden rounded-t-[28px] bg-[#bed6d7]">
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
            className="absolute right-3 top-3"
            variant="overlay"
          />
        </div>

        {item.isBriksyExclusive && (
          <div className="absolute bottom-0 right-3 z-20 flex translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#EBEBEB] bg-white px-3 py-1.5 text-primary-brown shadow-[0_2px_8px_rgba(0,0,0,0.10)]">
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

      <div className="relative z-10 -mt-7 flex shrink-0 items-end justify-between px-3.5 md:px-4 lg:-mt-8 lg:px-5">
        <div className="flex flex-col items-center">
          <SafeImage
            loading="lazy"
            size="small"
            src={item.avatar}
            alt={item.name}
            className="h-[54px] w-[54px] rounded-full border-2 border-white object-cover md:h-[62px] md:w-[62px] lg:h-[70px] lg:w-[70px]"
          />
          <div className="-mt-3.5 h-5 w-5 overflow-hidden rounded-full border border-[#f8f4ee] bg-[#e2cbb3] lg:h-6 lg:w-6">
            <img loading="lazy" src={Approves} alt="Verified" className="h-full w-full object-cover" />
          </div>
        </div>

        <div className={`mb-1 flex shrink-0 items-center gap-1 ${item.isBriksyExclusive ? "pt-5" : ""}`}>
          <Star size={14} className="-mt-0.5 fill-[#FF8200] text-[#FF8200]" />
          <span className="text-xs font-medium text-primary-brown lg:text-[0.8125rem]">{item.rating}</span>
          <span className="text-xs text-primary-brown lg:text-[0.8125rem]">({item.reviews.toLocaleString()})</span>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-3.5 pt-1.5 md:px-4 lg:px-5">
        <h3 className="truncate text-[0.95rem] font-semibold leading-tight text-primary-brown lg:text-[1rem]">
          {truncateText(item.name, 30)}
        </h3>

        {item.tagLine && (
          <p className="mt-0.5 truncate text-xs text-primary-brown/90 lg:text-[0.8125rem]">
            {item.tagLine}
          </p>
        )}

        <div className="mt-1 flex items-center gap-1.5">
          <MapPin size={14} className="shrink-0 text-primary-brown" />
          <p className="truncate text-xs text-primary-brown lg:text-[0.8125rem]">
            {truncateText(item.location, 30)}
          </p>
        </div>

        {hasOrg ? (
          <>
            {visibleTags.length > 0 && (
              <div className="mt-2 flex max-h-[26px] flex-wrap gap-1.5 overflow-hidden">
                {visibleTags.map((tag, index) => (
                  <span
                    key={index}
                    className="flex h-[24px] items-center rounded-[14px] bg-[#ede8e4] px-2.5 text-[11px] text-[#222]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <div className="mt-auto flex items-center justify-between gap-2 pt-2">
              <div className="flex min-w-0 items-center gap-2">
                <SafeImage
                  loading="lazy"
                  size="small"
                  src={item.organizationAvatar}
                  alt={item.organizationName ?? ""}
                  className="h-5 w-5 shrink-0 rounded-full object-cover"
                />
                <span className="truncate text-xs text-primary-brown lg:text-[0.8125rem]">
                  From {item.organizationName}
                </span>
              </div>
              <ArrowRight size={16} className="shrink-0 text-primary-brown" />
            </div>
          </>
        ) : (
          <div className="mt-auto flex items-end justify-between gap-2 pt-2">
            <div className="flex max-h-[54px] flex-wrap gap-1.5 overflow-hidden">
              {visibleTags.map((tag, index) => (
                <span
                  key={index}
                  className="flex h-[24px] items-center rounded-[14px] bg-[#ede8e4] px-2.5 text-[11px] text-[#222]"
                >
                  {tag}
                </span>
              ))}
            </div>
            <ArrowRight size={16} className="mb-1 shrink-0 text-primary-brown" />
          </div>
        )}
      </div>
    </Link>
  );
};

export default ProfileGridCard;
