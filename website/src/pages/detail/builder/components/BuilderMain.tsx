import { useState } from "react";
import { ShieldCheck, Star, ChevronLeft, ChevronDown, Share } from "lucide-react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Location01Icon } from "@hugeicons/core-free-icons";
import { useNavigate } from "react-router-dom";
import Approves from "../../../../assets/logo/apprrove.svg";
import BuilderBackground from "../../../../assets/place holder/builderbg.svg";
import BusinessPlaceholder from "../../../../assets/place holder/bussinessholder.svg";
import FavoriteButton from "../../../../components/custom/FavoriteButton";
import { SafeImage } from "../../../../components/custom/SafeImage";

export interface BuilderHeaderModel {
  id: string;
  is_favourite?: boolean;
  isVerified?: boolean;
  name: string;
  type?: string | null;
  registration?: string | null;
  address?: string | null;
  rating: number;
  reviewsCount: number;
  licensedStaffSeats?: number | null;
  bannerImage: string;
  logo: string;
}

export interface BuilderTabItem {
  id: string;
  label: string;
}

export interface BuilderStatItem {
  icon: IconSvgElement;
  value: string;
  label: string;
}

export interface BuilderAboutModel {
  name: string;
  description: string;
}

export function BuilderHeader({ builder }: { builder: BuilderHeaderModel }) {
  const navigate = useNavigate();
  const circleBtn =
    "w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-primary-brown hover:bg-gray-50 transition-colors cursor-pointer";

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: builder.name, url: window.location.href });
      } catch {
        // user cancelled share
      }
    } else {
      await navigator.clipboard?.writeText(window.location.href);
    }
  };

  const formattedRating = Number(builder.rating) > 0 ? Number(builder.rating).toFixed(1) : "New";
  const metaLabel =
    builder.licensedStaffSeats && builder.licensedStaffSeats > 0
      ? `${builder.licensedStaffSeats} ${builder.licensedStaffSeats === 1 ? "person works" : "people work"} here`
      : builder.type || builder.registration;

  return (
    <div className="w-full flex flex-col">
      <div className="w-full relative h-[220px] sm:h-[280px] md:h-60 md:rounded-[16px] overflow-hidden bg-[#E2CBB3]">
        {/* Mobile Overlay Header */}
        <div className="md:hidden absolute top-4 inset-x-0 px-4 flex justify-between z-10">
          <button
            type="button"
            onClick={() => {
              if (window.history.length > 1) {
                navigate(-1);
              } else {
                navigate("/");
              }
            }}
            className={circleBtn}
            aria-label="Go back"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex items-center gap-3 pointer-events-auto">
            <button type="button" onClick={handleShare} className={circleBtn} aria-label="Share">
              <Share size={18} />
            </button>
            <FavoriteButton
              variant="icon-only"
              showText={false}
              iconSize={18}
              className={circleBtn}
              targetId={builder.id}
              targetType="organization"
              initialIsFavourite={Boolean(builder.is_favourite)}
            />
          </div>
        </div>

        <SafeImage
          src={builder.bannerImage}
          fallback={BuilderBackground}
          alt={`${builder.name} banner`}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="px-4 md:px-0 flex flex-col gap-4">
        <div className="ml-2 sm:ml-6 md:ml-10 -mt-12 sm:-mt-16 md:-mt-20 relative z-20 h-24 w-24 sm:h-28 sm:w-28 md:h-[136px] md:w-[136px] shrink-0 rounded-2xl overflow-hidden border-2 border-white shadow-sm bg-white">
          <SafeImage
            src={builder.logo}
            fallback={BusinessPlaceholder}
            alt={builder.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <h1 className="text-[1.5rem] md:text-[1.875rem] font-medium text-primary-brown leading-tight">
            {builder.name}
          </h1>

          {builder.address && (
            <div className="flex items-center gap-1.5 text-[0.9375rem] text-primary-brown">
              <HugeiconsIcon icon={Location01Icon} size={17} className="text-primary-brown shrink-0" />
              <span>{builder.address}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 mt-0.5 text-[0.875rem] text-primary-brown">
            <div className="flex items-center gap-1.5">
              <Star size={16} className="fill-[#F55620] text-[#F55620] -mt-0.5 shrink-0" />
              <span className="font-medium">{formattedRating}</span>
              {builder.reviewsCount > 0 && (
                <span className="text-primary-light-brown">
                  ({builder.reviewsCount} {builder.reviewsCount === 1 ? "review" : "reviews"})
                </span>
              )}
            </div>

            {(builder.isVerified || metaLabel) && (
              <>
                <span className="text-primary-light-brown">•</span>
                <div className="flex items-center gap-1.5">
                  {builder.isVerified && (
                    <img src={Approves} className="h-4 w-auto shrink-0" alt="Verified" />
                  )}
                  {metaLabel && <span>{metaLabel}</span>}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function BuilderTabs({ tabs }: { tabs: BuilderTabItem[] }) {
  const [activeId, setActiveId] = useState(tabs[0]?.id || "overview");

  if (!tabs.length) return null;

  const handleScroll = (id: string) => {
    setActiveId(id);
    const element = document.getElementById(id);
    if (element) {
      const offset = 110;
      const y = element.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <div className="w-full border-b border-[#E5DDD3] overflow-x-auto no-scrollbar">
      <div className="flex items-center gap-6 sm:gap-8 min-w-max">
        {tabs.map((tab) => {
          const isActive = activeId === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleScroll(tab.id)}
              className={`py-3 text-[0.75rem] sm:text-[0.8125rem] uppercase tracking-[0.06em] font-medium transition-colors cursor-pointer border-b-2 ${
                isActive
                  ? "text-primary-brown border-primary-brown"
                  : "text-[#9B938B] hover:text-primary-brown border-transparent"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function BuilderAbout({
  about,
  stats = [],
}: {
  about: BuilderAboutModel;
  stats?: BuilderStatItem[];
}) {
  const [expanded, setExpanded] = useState(false);
  const showToggle = about.description.length > 240;

  return (
    <div className="flex flex-col md:flex-row gap-6 lg:gap-8 items-start w-full">
      <div className="flex-1 min-w-0 flex flex-col gap-2.5">
        <h2 className="text-[1.25rem] sm:text-[1.375rem] font-medium leading-[28px] text-[#222222]">
          About {about.name}
        </h2>

        <p
          className={`text-[0.875rem] sm:text-[0.9375rem] font-normal leading-[24px] text-black whitespace-pre-line ${
            !expanded ? "line-clamp-7" : ""
          }`}
        >
          {about.description}
        </p>

        {showToggle && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="w-fit flex items-center gap-1.5 text-[0.875rem] font-medium text-[#8B6F54] hover:opacity-80 transition cursor-pointer mt-1"
          >
            <span>{expanded ? "read less" : "read more"}</span>
            <ChevronDown
              size={16}
              className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>

      {stats.length > 0 && (
        <div className="w-full md:w-[304px] shrink-0 bg-white rounded-[14px] border border-[#EDE8E4] shadow-2xs divide-y divide-[#F0ECE9] overflow-hidden">
          {stats.map((stat, idx) => (
            <div key={`${stat.label}-${idx}`} className="flex items-center gap-3 px-4 py-4 text-[0.875rem]">
              <HugeiconsIcon
                icon={stat.icon}
                size={20}
                className="text-primary-brown shrink-0"
              />
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0 leading-snug">
                <span className="font-semibold text-primary-brown">{stat.value}</span>
                <span className="text-primary-brown">{stat.label}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function BuilderContact({ name = "this organisation" }: { name?: string }) {
  const options = [
    { title: "Build a new home", desc: "On my own land or yours" },
    { title: "House and land package", desc: "Ready-to-go packages" },
    { title: "Knockdown rebuild", desc: "Existing home on site" },
    { title: "Visit a display home", desc: "Book an appointment" },
    { title: "An advertised home", desc: "Enquire about a listing" },
    { title: "General enquiry", desc: "Something else" }
  ];

  return (
    <div className="flex flex-col gap-8 w-full pb-16">
      <h2 className="text-[1.5rem] font-medium text-primary-brown">Contact {name}</h2>

      <div className="bg-white p-6 md:p-8 rounded-[1.5rem] shadow-sm border border-gray-50 w-full flex flex-col gap-6">
        <h3 className="text-[0.875rem] font-medium text-primary-brown">What's your enquiry about?</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {options.map((opt) => (
            <button
              key={opt.title}
              className="flex flex-col items-start p-4 bg-white-50 hover:bg-white-100 rounded-xl text-left transition-colors border border-transparent hover:border-primary-light-brown/60"
            >
              <div className="text-[0.875rem] font-medium text-primary-brown">{opt.title}</div>
              <div className="text-[0.75rem] text-primary-light-brown mt-1">{opt.desc}</div>
            </button>
          ))}
        </div>

        <div className="flex justify-end mt-2">
          <button className="bg-primary-brown text-white py-3 px-20 rounded-xl font-medium text-[0.875rem] hover:bg-[#4a361a] transition-colors">
            Next
          </button>
        </div>
      </div>

      <div className="flex justify-center mt-4">
        <div className="bg-white py-4 px-6 rounded-2xl border border-gray-50 shadow-sm flex items-center gap-4 max-w-lg">
          <ShieldCheck className="text-primary-light-brown/60 shrink-0" size={32} />
          <p className="text-[0.75rem] text-primary-brown leading-tight font-medium">
            To protect yourself from fraud, only use the contact details provided and verified by BRIKSY.
          </p>
        </div>
      </div>
    </div>
  );
}
