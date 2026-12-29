import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, Check, Globe, HardHat, Home, Sparkles, Tag, User, Users, Wrench } from "lucide-react";
import personalAccountImg from "../../../../assets/login/personal-account.svg";
import businessAccountImg from "../../../../assets/login/business-account.svg";
import { ScreenWrapper } from "../../shared";

export type AccountType = "personal" | "business";

const BUSINESS_TYPES = [
  { label: "Real Estate Agents", icon: Home },
  { label: "Buyers Agents", icon: Users },
  { label: "Builders", icon: HardHat },
  { label: "Trades & Professionals", icon: Wrench },
] as const;

const MOBILE_HIGHLIGHTS = [
  { label: "AI-powered search", icon: Sparkles },
  { label: "10 languages", icon: Globe },
  { label: "Exclusive offers", icon: Tag },
] as const;

const ACCOUNT_OPTIONS = [
  {
    type: "personal" as AccountType,
    image: personalAccountImg,
    icon: User,
    title: "Personal Account",
    mobileTitle: "Personal account",
    shortLabel: "Personal",
    subtitle: "I’m looking for property or services.",
    mobileSummary: null as string | null,
    features: ["Buy, rent or sell residential & commercial property", "Save properties & services", "Find verified professionals"],
    cta: "Create Personal Account",
    caption: "Free",
    mobileCaption: "Free · Takes about a minute",
  },
  {
    type: "business" as AccountType,
    image: businessAccountImg,
    icon: Briefcase,
    title: "Business Account",
    mobileTitle: "Business account",
    shortLabel: "Business",
    subtitle: "I provide property or professional services.",
    mobileSummary: "For real estate agents, buyers agents, builders, trades & professionals.",
    features: ["Showcase your business & services", "Reach more customers in your service areas", "Grow your business with enquiries"],
    cta: "Create Business Account",
    caption: "Plans for property, builders, trades & professionals",
    mobileCaption: "Plans for property, builders, trades & professionals",
  },
] as const;

export const AccountTypeScreen = ({ onSelect }: { onSelect: (type: AccountType) => void }) => {
  const [selectedType, setSelectedType] = useState<AccountType>("personal");
  const selected = ACCOUNT_OPTIONS.find((o) => o.type === selectedType) ?? ACCOUNT_OPTIONS[0];

  const handleCardClick = (type: AccountType) => {
    // ponytail: single card button branches action at md (48rem); split if a11y requires separate radio vs submit roles
    if (window.matchMedia("(min-width: 48rem)").matches) onSelect(type);
    else setSelectedType(type);
  };

  return (
    <ScreenWrapper showBack={false} wide>
      <div className="flex flex-col flex-1 min-h-full w-full text-primary-brown">
        <span className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-terracotta">JOIN BRIKSY</span>
        <h1 className="mt-[0.375rem] text-[1.75rem] md:text-[1.875rem] font-medium leading-[1.15] tracking-[-0.025em]">
          How would you like to use Briksy?
        </h1>
        <p className="mt-[0.5rem] text-[0.875rem] leading-[1.45] text-primary-light-brown max-w-[30rem]">
          Choose an account type to get started. You can always explore the whole platform once you&apos;re in.
        </p>

        <div className="mt-[1.25rem] md:mt-[1.375rem] flex flex-col gap-[0.875rem] md:grid md:grid-cols-2 md:gap-[1rem] w-full md:items-stretch">
          {ACCOUNT_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = selectedType === option.type;
            return (
              <button
                key={option.type}
                type="button"
                onClick={() => handleCardClick(option.type)}
                className={`group flex flex-col text-left rounded-[1rem] bg-white p-[1rem] md:p-[0.875rem] lg:p-[1rem] transition-all cursor-pointer md:border-[0.0625rem] md:border-warm-border-alt md:shadow-none md:hover:border-primary-brown/45 md:hover:shadow-[0_0.5rem_1.5rem_rgba(52,37,17,0.08)] ${
                  isSelected
                    ? "border-[0.09375rem] border-primary-brown shadow-[0_0.25rem_1rem_rgba(52,37,17,0.06)]"
                    : "border-[0.0625rem] border-warm-border-alt"
                }`}
              >
                <span className="flex items-center gap-[0.75rem] w-full md:flex-col md:items-stretch md:gap-[1rem]">
                  <span className="block w-[3.5rem] h-[3.5rem] rounded-[0.625rem] md:w-full md:h-auto md:aspect-[16/8.6] md:rounded-[0.6875rem] overflow-hidden shrink-0">
                    <img src={option.image} alt={option.title} className="block w-full h-full object-cover transition-transform duration-300 md:group-hover:scale-[1.02]" />
                  </span>

                  <span className="flex-1 min-w-0 md:flex md:items-center md:gap-[0.75rem]">
                    <span className="hidden md:flex w-[2.75rem] h-[2.75rem] rounded-full bg-surface-oat items-center justify-center shrink-0">
                      <Icon className="w-[1.125rem] h-[1.125rem]" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="block min-w-0">
                      <span className="flex items-center gap-[0.375rem] text-[0.9375rem] md:text-[1.0625rem] font-semibold leading-[1.25]">
                        <Icon className="w-[0.9375rem] h-[0.9375rem] shrink-0 md:hidden" strokeWidth={1.75} aria-hidden="true" />
                        <span className="md:hidden">{option.mobileTitle}</span>
                        <span className="hidden md:inline">{option.title}</span>
                      </span>
                      <span className="mt-[0.1875rem] md:mt-[0.125rem] block text-[0.75rem] leading-[1.35] text-primary-light-brown">
                        {option.subtitle}
                      </span>
                    </span>
                  </span>

                  <span
                    aria-hidden="true"
                    className={`md:hidden w-[1.375rem] h-[1.375rem] rounded-full shrink-0 flex items-center justify-center ${
                      isSelected ? "bg-primary-brown" : "border-[0.09375rem] border-taupe-warm bg-white"
                    }`}
                  >
                    {isSelected && <span className="w-[0.4375rem] h-[0.4375rem] rounded-full bg-white" />}
                  </span>
                </span>

                <span
                  className={`${
                    isSelected ? "mt-[0.875rem] pt-[0.875rem] border-t-[0.0625rem] border-parchment flex" : "hidden"
                  } md:flex md:mt-[1rem] md:pt-0 md:border-t-0 flex-col gap-[0.625rem] md:min-h-[6.25rem] w-full`}
                >
                  {option.features.map((feature) => (
                    <span key={feature} className="flex items-start gap-[0.5rem] text-[0.8125rem] leading-[1.35]">
                      <Check className="w-[0.9375rem] h-[0.9375rem] mt-[0.125rem] shrink-0 text-terracotta" strokeWidth={2.25} aria-hidden="true" />
                      <span>{feature}</span>
                    </span>
                  ))}
                </span>

                {!isSelected && option.mobileSummary && (
                  <span className="mt-[0.75rem] block text-[0.75rem] leading-[1.4] text-primary-light-brown md:hidden">
                    {option.mobileSummary}
                  </span>
                )}

                <span className="hidden md:inline-flex mt-[1.125rem] w-full h-[2.75rem] rounded-[0.6875rem] bg-primary-brown group-hover:bg-dark-bark text-white items-center justify-center gap-[0.5rem] px-[0.875rem] text-[0.8125rem] font-medium whitespace-nowrap transition-colors shrink-0">
                  <span>{option.cta}</span>
                  <ArrowRight className="w-[1rem] h-[1rem] shrink-0" aria-hidden="true" />
                </span>

                <span className="hidden md:block mt-[0.75rem] w-full text-center text-[0.6875rem] xl:text-[0.71875rem] font-medium leading-[1.35]">
                  {option.caption}
                </span>

                {option.type === "business" && (
                  <span className="hidden md:block mt-[0.875rem] pt-[0.875rem] border-t-[0.0625rem] border-parchment w-full">
                    <span className="grid grid-cols-4">
                      {BUSINESS_TYPES.map(({ label, icon: TypeIcon }) => (
                        <span key={label} className="flex flex-col items-center text-center px-[0.25rem] gap-[0.3125rem] border-r-[0.0625rem] last:border-r-0 border-parchment">
                          <TypeIcon className="w-[1.125rem] h-[1.125rem] text-terracotta shrink-0" strokeWidth={1.75} aria-hidden="true" />
                          <span className="text-[0.625rem] xl:text-[0.6875rem] leading-[1.2] text-primary-brown/85">{label}</span>
                        </span>
                      ))}
                    </span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-auto pt-[1.45rem] pb-[0.4rem] md:hidden flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-x-[0.5rem] gap-y-[0.375rem] text-[0.6875rem] text-primary-light-brown">
            {MOBILE_HIGHLIGHTS.map(({ label, icon: HighlightIcon }) => (
              <span key={label} className="inline-flex items-center gap-[0.3125rem] whitespace-nowrap">
                <HighlightIcon className="w-[0.875rem] h-[0.875rem] shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span>{label}</span>
              </span>
            ))}
          </div>
          <span className="my-[0.875rem] h-[0.0625rem] w-full bg-parchment" aria-hidden="true" />
          <button
            type="button"
            onClick={() => onSelect(selectedType)}
            className="w-full h-[3rem] rounded-[0.75rem] bg-primary-brown hover:bg-dark-bark text-white inline-flex items-center justify-center gap-[0.5rem] px-[1rem] text-[0.875rem] font-medium transition-colors cursor-pointer"
          >
            <span>Continue with {selected.shortLabel}</span>
            <ArrowRight className="w-[1rem] h-[1rem] shrink-0" aria-hidden="true" />
          </button>
          <p className="mt-[0.75rem] text-center text-[0.75rem] text-primary-light-brown">{selected.mobileCaption}</p>
        </div>

        <div className="mt-[0.875rem] md:mt-[1.75rem] flex items-center justify-center gap-[0.75rem]   w-full">
          <span className="hidden md:block h-[0.0625rem] flex-1 bg-parchment" aria-hidden="true" />
          <p className="text-[0.8125rem] text-primary-light-brown shrink-0">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-primary-brown underline underline-offset-[0.25rem] hover:text-primary-light-brown transition-colors">
              Log in
            </Link>
          </p>
          <span className="hidden md:block h-[0.0625rem] flex-1 bg-parchment" aria-hidden="true" />
        </div>
      </div>
    </ScreenWrapper>
  );
};
