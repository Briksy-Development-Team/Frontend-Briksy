import { useNavigate } from "react-router-dom";
import {
  Building2,
  Calendar,
  CalendarPlus,
  ChevronRight,
  Handshake,
  Landmark,
  Mail,
  Phone,
  Star,
} from "lucide-react";
import { SafeImage } from "../../../../components/custom/SafeImage";
import BusinessPlaceholder from "../../../../assets/lazy/smallerspacesvg.svg";
import Approves from "../../../../assets/logo/apprrove.svg";

const DEFAULT_INSPECTIONS = [
  { date: "Sat, Oct 2026", time: "10:00am - 10:30am" },
  { date: "Wed, Oct 2026", time: "10:00am - 10:30am" },
];

const NEED_HELP_LINKS = [
  {
    label: "Find a buyer's agent",
    href: "/agents?tab=buyers-agent",
    icon: <Building2 size={16} className="text-primary-brown shrink-0" />,
  },
  {
    label: "Find a mortgage broker",
    href: "/professionals?tab=mortgage-brokers&service_slug=mortgage-brokers",
    icon: <Landmark size={16} className="text-primary-brown shrink-0" />,
  },
  {
    label: "Find a conveyancer",
    href: "/professionals?tab=conveyancers&service_slug=conveyancers",
    icon: <Handshake size={16} className="text-primary-brown shrink-0" />,
  },
];

export interface ListedByCardProps {
  organizationId?: string;
  organizationName?: string;
  organizationLogo?: string;
  organizationCategory?: string;
  agent?: {
    id?: string | null;
    slug?: string | null;
    name?: string | null;
    role?: string | null;
    avatar?: string | null;
    phone?: string | null;
    email?: string | null;
    verified?: string | null;
    agency?: string | null;
  } | null;
  creator?: {
    id?: string;
    name?: string;
    email?: string | null;
    mobile_number?: string | null;
  } | null;
  rating?: number | null;
  reviewsCount?: number | null;
  onEnquiry?: () => void;
  onPhoneReveal?: () => void;
}

export const ListedByCard = ({
  organizationId,
  organizationName,
  organizationLogo,
  organizationCategory,
  agent,
  creator,
  rating,
  reviewsCount,
  onEnquiry,
  onPhoneReveal,
}: ListedByCardProps) => {
  const navigate = useNavigate();

  const agentName = agent?.name || creator?.name || "James Carter";
  const agentRole = agent?.role || "Senior Sales Agent";
  const agencyName = organizationName || agent?.agency || "Carter Real Estate";
  const agencyTag = organizationCategory || "Property Management";
  const agentAvatar = agent?.avatar || BusinessPlaceholder;
  const agencyLogo = organizationLogo || BusinessPlaceholder;
  const agentPhone = agent?.phone || creator?.mobile_number;
  const displayRating = rating && rating > 0 ? rating : 4.5;
  const displayReviews = reviewsCount && reviewsCount > 0 ? reviewsCount : 123;

  const handleCall = () => {
    if (agentPhone) {
      onPhoneReveal?.();
      window.location.href = `tel:${agentPhone}`;
    } else if (onEnquiry) {
      onEnquiry();
    }
  };

  const handleViewProfile = () => {
    navigate(agent?.slug || agent?.id ? `/agent/${agent.slug || agent.id}` : organizationId ? `/builder/${organizationId}` : "/agents");
  };

  const handleViewAgency = () => {
    navigate(organizationId ? `/builder/${organizationId}` : "/agents");
  };

  return (
    <div className="flex flex-col gap-2 w-full font-helvetica text-primary-brown">
      <span className="text-[17px] lg:text-[0.875rem] font-medium lg:font-bold lg:uppercase lg:tracking-wider text-primary-brown px-0.5">
        Listed by
      </span>
      <div className="w-full bg-white rounded-2xl border border-white-100 p-4 sm:p-5 shadow-xs flex flex-col gap-3.5">
        <div className="flex items-center gap-3.5">
          <div className="relative shrink-0 flex flex-col items-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border border-white-100 bg-cream">
              <SafeImage size="small" src={agentAvatar} alt={agentName} className="h-full w-full object-cover" />
            </div>
            <img
              loading="lazy"
              src={Approves}
              alt="Verified"
              className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 h-5 w-5 sm:h-6 sm:w-6 drop-shadow-2xs"
            />
          </div>

          <div className="flex flex-col min-w-0">
            <h3 className="text-[17px] sm:text-[1.25rem] font-medium text-primary-brown leading-tight truncate">
              {agentName}
            </h3>
            <p className="text-[13px] text-primary-light-brown truncate mt-0.5">{agentRole}</p>
            <div className="flex items-center gap-1 mt-1 text-[13px] font-medium text-primary-brown">
              <Star size={13} className="fill-amber-star text-amber-star" />
              <span className="font-semibold">{displayRating}</span>
              <span className="text-primary-light-brown">({displayReviews} reviews)</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleViewAgency}
          className="flex items-center justify-between gap-3 border-t border-b border-white-100 py-3 text-left hover:opacity-80 transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <SafeImage
              size="small"
              src={agencyLogo}
              alt={agencyName}
              className="h-8 w-8 rounded-full object-cover border border-white-100 shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-[13.5px] font-medium text-primary-brown truncate">{agencyName}</span>
              <span className="text-[11.5px] text-primary-light-brown truncate">{agencyTag}</span>
            </div>
          </div>
          <ChevronRight size={15} className="text-primary-light-brown shrink-0" />
        </button>

        <button
          type="button"
          onClick={onEnquiry}
          className="hidden lg:flex w-full h-10 rounded-full bg-primary-brown text-white-50 text-[0.875rem] font-medium items-center justify-center gap-2 transition shadow-2xs cursor-pointer"
        >
          <Mail size={16} />
          <span>Get In touch</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleCall}
            className="flex-1 h-9 rounded-full border border-white-100 bg-white text-primary-brown text-[0.875rem] font-medium hover:bg-white-50 transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Phone size={14} className="lg:hidden" />
            <span>Call</span>
          </button>
          <button
            type="button"
            onClick={handleViewProfile}
            className="flex-1 h-9 rounded-full border border-white-100 bg-white text-primary-brown text-[0.875rem] font-medium hover:bg-white-50 transition inline-flex items-center justify-center cursor-pointer"
          >
            View profile
          </button>
        </div>
      </div>
    </div>
  );
};

export const InspectionCard = ({ onEnquiry }: { onEnquiry?: () => void }) => {
  const [next, ...rest] = DEFAULT_INSPECTIONS;

  return (
    <div className="flex flex-col gap-2 w-full font-helvetica text-primary-brown">
      <span className="hidden lg:block text-[0.875rem] font-bold uppercase tracking-wider text-primary-brown px-1">
        Inspection Time
      </span>
      <div className="w-full bg-white rounded-2xl border border-white-100 overflow-hidden shadow-xs flex flex-col">
        <div className="flex items-center justify-between gap-3 p-3.5 sm:p-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 lg:h-auto lg:w-auto shrink-0 items-center justify-center rounded-full bg-cream lg:bg-transparent">
              <Calendar size={17} className="text-primary-brown shrink-0" />
            </span>
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] text-primary-light-brown lg:hidden">Next inspection</span>
              <span className="text-[0.875rem] font-medium text-primary-brown truncate">{next.date}</span>
              <span className="text-[12px] text-primary-light-brown lg:hidden">{next.time}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onEnquiry}
            className="lg:hidden inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-sand px-3 py-1.5 text-[12px] font-medium text-primary-brown hover:bg-white-50 cursor-pointer"
          >
            <CalendarPlus size={14} />
            <span>Add</span>
          </button>
          <span className="hidden lg:inline text-[13px] text-primary-brown shrink-0">{next.time}</span>
        </div>

        {rest.map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={onEnquiry}
            className="w-full border-t border-white-100/80 px-4 py-3 flex items-center justify-between text-left hover:bg-white-50 transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5 text-primary-brown min-w-0">
              <Calendar size={17} className="hidden lg:inline text-primary-brown shrink-0" />
              <span className="text-[12.5px] lg:text-[0.875rem] font-medium text-primary-light-brown lg:text-primary-brown truncate">
                {item.date}
                <span className="lg:hidden"> · {item.time}</span>
              </span>
            </div>
            <span className="hidden lg:inline text-[13px] text-primary-brown shrink-0">{item.time}</span>
            <ChevronRight size={15} className="lg:hidden text-primary-light-brown shrink-0" />
          </button>
        ))}

        <button
          type="button"
          onClick={onEnquiry}
          className="hidden lg:flex w-full p-4 items-center justify-between text-left bg-primary-brown border-t border-white-100/80 transition cursor-pointer"
        >
          <span className="text-[0.875rem] font-medium text-white">View Inspection Time</span>
          <ChevronRight size={16} className="text-white" />
        </button>
      </div>
    </div>
  );
};

export const NeedHelpCard = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-2 w-full font-helvetica text-primary-brown">
      <span className="text-[17px] lg:text-[0.875rem] font-medium lg:font-bold lg:uppercase lg:tracking-wider text-primary-brown px-0.5">
        Need help buying?
      </span>
      <div className="w-full bg-white rounded-2xl border border-white-100 overflow-hidden shadow-xs divide-y divide-white-100/80">
        {NEED_HELP_LINKS.map((item) => (
          <button
            key={item.href}
            type="button"
            onClick={() => navigate(item.href)}
            className="w-full p-3.5 sm:p-4 flex items-center justify-between text-left hover:bg-white-50 transition cursor-pointer"
          >
            <div className="flex items-center gap-3 text-primary-brown">
              <span className="flex h-8 w-8 lg:h-auto lg:w-auto shrink-0 items-center justify-center rounded-full bg-cream lg:bg-transparent">
                {item.icon}
              </span>
              <span className="text-[13.5px] lg:text-[0.875rem] font-medium text-primary-brown">
                {item.label}
              </span>
            </div>
            <ChevronRight size={16} className="text-primary-light-brown lg:text-primary-brown shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
};
