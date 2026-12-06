import { Calendar, ChevronRight, Clock, Globe, MapPin, Phone, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Approves from "../../../assets/logo/apprrove.svg";
import Verify from "../../../assets/icons/verify.svg";
import BusinessPlaceholder from "../../../assets/place holder/bussinessholder.svg";
import { SafeImage } from "../../../components/custom/SafeImage";

const CARD = "w-full bg-white rounded-[16px] border border-[#EDE8E4] p-4 sm:p-5 flex flex-col gap-3.5 shadow-xs";
const LIST_CARD = "w-full bg-white rounded-[14px] border border-[#EDE8E4] overflow-hidden shadow-xs";
const PRIMARY_BTN = "w-full h-10 rounded-full bg-[#342511] text-[#F8F4EE] text-[14px] font-medium hover:bg-[#251a0b] active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center";
const OUTLINE_BTN = "h-10 rounded-full border border-[#EDE8E4] bg-white text-[#342511] text-[14px] font-medium hover:bg-neutral-50 active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center";

const NEED_HELP = [
  ["Find a Buyer's Agent", "/agents?tab=buyers-agent"],
  ["Find a Mortgage Broker", "/professionals?tab=mortgage-brokers&service_slug=mortgage-brokers"],
  ["Find a Conveyancer", "/professionals?tab=conveyancers&service_slug=conveyancers"],
] as const;

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

const callOrEnquiry = (phone?: string | null, onEnquiry?: () => void) => {
  if (phone) window.location.href = `tel:${phone}`;
  else onEnquiry?.();
};

export const OrganizationVerifiedBadge = () => (
  <div
    className="w-full bg-white rounded-xl py-3 px-6 flex justify-center items-center gap-2.5"
    style={{ boxShadow: "0px 0px 13px 0px rgba(0, 0, 0, 0.12)" }}
  >
    <img src={Verify} alt="Verified by Briksy" className="w-[51px] h-[34px] object-contain" />
    <span className="font-medium text-[0.875rem] text-[#342511]">Verified by Briksy</span>
  </div>
);

export function OrganizationContactCard({
  name,
  address,
  contactPhone,
  website,
  operatingHours = "Mon-Sat, 12:00AM-12:00AM",
  onEnquiry,
}: {
  name?: string;
  address?: string | null;
  contactPhone?: string | null;
  website?: string | null;
  operatingHours?: string | null;
  onEnquiry?: () => void;
}) {
  const displayName = name || "Harkaway Homes";
  const rows = [
    { label: "Address", value: address, icon: MapPin },
    { label: "Hours", value: operatingHours, icon: Clock },
    { label: "Phone", value: contactPhone, icon: Phone },
    { label: "Website", value: website, icon: Globe },
  ].filter((row): row is { label: string; value: string; icon: typeof MapPin } => Boolean(row.value));

  return (
    <div className="flex flex-col gap-2 w-full">
      <h3 className="lg:hidden text-[18px] font-medium leading-[28px] text-[#222222]">
        Contact details
      </h3>
      <div className={CARD}>
        <h3 className="hidden lg:block text-[20px] font-medium leading-[28px] tracking-[-0.005em] text-[#342511]">
          Contact Details
        </h3>

        <div className="lg:border lg:border-[#E7E7E4] lg:rounded-[10px] lg:p-3 flex flex-col divide-y divide-[#EDE8E4] lg:divide-y-0 lg:gap-1.5">
          {rows.map(({ label, value, icon: Icon }, i) => (
            <div key={label} className={i > 0 ? "pt-3 lg:pt-0" : ""}>
              {i > 0 && <div className="hidden lg:block h-[1px] bg-[#E7E7E4] w-full my-1" />}
              <div className={`flex items-center gap-3 lg:flex-col lg:items-start lg:gap-0.5 ${i < rows.length - 1 ? "pb-3 lg:pb-0" : ""}`}>
                <span className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8F4EE] text-[#7C5F42]">
                  <Icon size={16} />
                </span>
                <div className="min-w-0 flex flex-col gap-0.5">
                  <span className="text-[12px] font-normal text-[#8B6F54]">{label}</span>
                  <span className="text-[14px] font-medium text-primary-brown lg:text-black leading-tight break-words">{value}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden lg:flex flex-col gap-2.5">
          <button type="button" onClick={onEnquiry} className={PRIMARY_BTN}>
            Request a free consultation
          </button>
          <div className="flex items-center gap-3">
            <button type="button" onClick={onEnquiry} className={`flex-1 ${OUTLINE_BTN}`}>
              Enquiry
            </button>
            <button type="button" onClick={() => callOrEnquiry(contactPhone, onEnquiry)} className={`flex-1 ${OUTLINE_BTN}`}>
              Call Agency
            </button>
          </div>
        </div>

        <p className="hidden lg:block text-[13px] font-normal leading-[19px] text-black">
          Enquiries go directly to {displayName}. BRIKSY never charges buyers.
        </p>
      </div>
    </div>
  );
}

export function OrganizationNeedHelpCard() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <h3 className="px-1.5 text-[20px] font-medium leading-[28px] tracking-[-0.005em] text-[#222222]">
        Need Help with ?
      </h3>
      <div className={LIST_CARD}>
        {NEED_HELP.map(([label, href], i) => (
          <div key={label}>
            {i > 0 && <div className="h-[1px] bg-[#EDE8E4] w-full" />}
            <button
              type="button"
              onClick={() => navigate(href)}
              className="w-full p-4 flex items-center justify-between text-left transition-colors hover:bg-[#F8F4EE] active:bg-[#EDE8E4]/50 cursor-pointer"
            >
              <span className="text-[14px] font-medium leading-[20px] text-[#342511]">{label}</span>
              <ChevronRight size={18} className="text-[#342511] shrink-0" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Builder / organization detail sidebar (Figma 589-1662). */
export function OrganizationSidebar(props: {
  name?: string;
  address?: string | null;
  contactPhone?: string | null;
  website?: string | null;
  operatingHours?: string | null;
  onEnquiry?: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 w-full">
      <OrganizationVerifiedBadge />
      <OrganizationContactCard {...props} />
      <OrganizationNeedHelpCard />
    </div>
  );
}

export interface AgentProfileCardProps {
  name?: string;
  profession?: string | null;
  avatar?: string | null;
  rating?: number;
  reviewsCount?: number;
  phone?: string | null;
  isVerified?: boolean;
  onEnquiry?: () => void;
}

export function AgentProfileCard({
  name,
  profession,
  avatar,
  rating = 0,
  reviewsCount = 0,
  phone,
  isVerified = false,
  onEnquiry,
}: AgentProfileCardProps) {
  const displayName = name || "Briksy Professional";

  return (
    <div className={CARD}>
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          <SafeImage
            src={avatar || BusinessPlaceholder}
            fallback={BusinessPlaceholder}
            alt={displayName}
            className="w-[72px] h-[72px] rounded-full object-cover border border-[#EDE8E4] bg-[#F8F4EE]"
          />
          {isVerified && (
            <img
              src={Approves}
              alt="Verified"
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 h-[26px] w-[26px] rounded-full border border-[#F8F4EE] bg-[#E2CBB3] object-cover shadow-2xs"
            />
          )}
        </div>

        <div className="min-w-0 flex-1 flex flex-col gap-0.5">
          <h3 className="text-[20px] font-medium leading-[26px] tracking-[-0.005em] text-[#342511] break-words">
            {displayName}
          </h3>
          <p className="text-[13px] font-normal leading-[18px] text-[#8B6F54] truncate">
            {profession || "Profession"}
          </p>
          <div className="flex items-center gap-1.5 mt-1 text-[13px] text-[#342511]">
            <Star size={14} className="fill-[#FF8200] text-[#FF8200] shrink-0" />
            <span className="font-medium">{Number(rating) > 0 ? Number(rating).toFixed(1) : "New"}</span>
            {reviewsCount > 0 && (
              <span className="text-[#8B6F54]">
                ({reviewsCount} {reviewsCount === 1 ? "review" : "reviews"})
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 mt-1">
        <button type="button" onClick={onEnquiry} className={PRIMARY_BTN}>
          Send a enquiry
        </button>
        <button type="button" onClick={() => callOrEnquiry(phone, onEnquiry)} className={`w-full ${OUTLINE_BTN}`}>
          Call
        </button>
      </div>

      <p className="text-[13px] font-normal leading-[19px] text-black">
        Enquiries go directly to {displayName}. BRIKSY never charges buyers.
      </p>
    </div>
  );
}

/* ponytail: static Mon-Sat/Sun hours until organization API adds per-day opening_hours; accept an openingHours prop when backend supports it */
export function OpeningHoursCard() {
  const today = DAYS[(new Date().getDay() + 6) % 7];

  return (
    <div className="flex flex-col gap-2 w-full">
      <h4 className="text-[18px] font-medium leading-[28px] text-[#222222] lg:px-1 lg:text-[13px] lg:font-semibold lg:uppercase lg:tracking-[0.02em] lg:text-[#342511]">
        <span className="lg:hidden">Opening hours</span>
        <span className="hidden lg:inline">OPENING HOURS</span>
      </h4>
      <div className={LIST_CARD}>
        {DAYS.map((day, i) => (
          <div key={day}>
            {i > 0 && <div className="h-[1px] bg-[#EDE8E4] w-full" />}
            <div className="px-4 py-3.5 flex items-center justify-between gap-3 text-[13.5px] lg:text-[14px]">
              <span className="flex items-center gap-2.5 font-medium text-[#342511]">
                <Calendar size={16} className="hidden lg:inline shrink-0" />
                <span>
                  {day}
                  {day === today && (
                    <span className="lg:hidden font-normal text-[#7C5F42]"> · Today</span>
                  )}
                </span>
              </span>
              <span className="text-[13px] text-[#8B6F54] shrink-0">
                {day === "Sunday" ? "Closed" : "7:00am - 7:00pm"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Agent / service detail sidebar (Figma 589-2095). */
export function AgentServiceSidebar(props: AgentProfileCardProps) {
  return (
    <div className="flex flex-col gap-4 w-full">
      <OrganizationVerifiedBadge />
      <AgentProfileCard {...props} />
      <OpeningHoursCard />
    </div>
  );
}
