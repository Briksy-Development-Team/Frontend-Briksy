import { useState } from "react";
import { Check, Star, ChevronLeft, ChevronDown, Share, ShieldCheck } from "lucide-react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Location01Icon } from "@hugeicons/core-free-icons";
import { useNavigate } from "react-router-dom";
import Approves from "../../../../assets/logo/apprrove.svg";
import BuilderBackground from "../../../../assets/lazy/largerspace.svg";
import BusinessPlaceholder from "../../../../assets/lazy/smallerspacesvg.svg";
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

export interface BuilderStatItem {
  icon: IconSvgElement;
  value: string;
  label: string;
  href?: string;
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
      <div className="relative h-[220px] sm:h-[280px] md:h-60 -mx-4 sm:mx-0 md:rounded-[16px] overflow-hidden bg-primary-bleach">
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

      <div className="flex flex-col gap-3.5 sm:gap-4">
        <div className="ml-0 sm:ml-6 md:ml-10 -mt-10 sm:-mt-16 md:-mt-20 relative z-20 h-20 w-20 sm:h-28 sm:w-28 md:h-[136px] md:w-[136px] shrink-0 rounded-2xl overflow-hidden border-2 border-white shadow-sm bg-white">
          <SafeImage
            size="small"
            src={builder.logo}
            fallback={BusinessPlaceholder}
            alt={builder.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[1.5rem] md:text-[1.875rem] font-medium text-primary-brown leading-tight">
              {builder.name}
            </h1>
            {builder.isVerified && (
              <span className="lg:hidden inline-flex items-center gap-1 rounded-full bg-success-tint border border-success-border px-2.5 py-0.5 text-[11px] font-medium text-success">
                <Check size={12} />
                <span>Verified</span>
              </span>
            )}
          </div>

          {(builder.type || builder.address) && (
            <div className="flex flex-wrap items-center gap-1.5 text-[13.5px] sm:text-[0.9375rem] text-primary-light-brown lg:text-primary-brown">
              {builder.type && <span className="lg:hidden">{builder.type}</span>}
              {builder.type && builder.address && <span className="lg:hidden">·</span>}
              {builder.address && (
                <span className="inline-flex items-center gap-1.5">
                  <HugeiconsIcon icon={Location01Icon} size={16} className="hidden lg:inline text-primary-brown shrink-0" />
                  <span>{builder.address}</span>
                </span>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 mt-0.5 text-[0.875rem] text-primary-brown">
            <div className="flex items-center gap-1.5">
              <Star size={16} className="fill-ai-orange text-ai-orange -mt-0.5 shrink-0" />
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
                    <img src={Approves} className="hidden lg:block h-4 w-auto shrink-0" alt="Verified" />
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
    <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start w-full">
      <div className="flex-1 min-w-0 flex flex-col gap-2.5">
        <h2 className="text-[18px] sm:text-[1.375rem] font-medium leading-[28px] text-ink">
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
            className="w-fit flex items-center gap-1.5 text-[0.875rem] font-medium text-muted-brown hover:opacity-80 transition cursor-pointer mt-1"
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
        <div className="hidden lg:block w-full lg:w-[304px] shrink-0 bg-white rounded-[14px] border border-sand shadow-2xs divide-y divide-sand-pale overflow-hidden">
          {stats.map((stat, idx) => (
            <div key={`${stat.label}-${idx}`} className="flex items-center gap-3 px-4 py-4 text-[0.875rem]">
              <HugeiconsIcon
                icon={stat.icon}
                size={20}
                className="text-primary-brown shrink-0"
              />
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0 leading-snug">
                {stat.href ? <a href={stat.href} target="_blank" rel="noreferrer" className="font-semibold text-primary-brown underline underline-offset-2">{stat.value}</a> : <span className="font-semibold text-primary-brown">{stat.value}</span>}
                {stat.href ? <a href={stat.href} target="_blank" rel="noreferrer" className="text-primary-brown underline underline-offset-2">{stat.label}</a> : <span className="text-primary-brown">{stat.label}</span>}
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
          <button className="bg-primary-brown text-white py-3 px-20 rounded-xl font-medium text-[0.875rem] hover:bg-roast transition-colors">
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
