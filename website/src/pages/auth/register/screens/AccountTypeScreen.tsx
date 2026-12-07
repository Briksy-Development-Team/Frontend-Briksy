import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Check,
  HardHat,
  Home,
  User,
  Users,
  Wrench,
} from "lucide-react";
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

const ACCOUNT_OPTIONS = [
  {
    type: "personal" as AccountType,
    image: personalAccountImg,
    icon: User,
    title: "Personal Account",
    subtitle: "I’m looking for property or services.",
    features: [
      "Buy, rent or sell residential & commercial property",
      "Save properties & services",
      "Find verified professionals",
    ],
    cta: "Create Personal Account",
    caption: "Free",
    showBusinessTypes: false,
  },
  {
    type: "business" as AccountType,
    image: businessAccountImg,
    icon: Briefcase,
    title: "Business Account",
    subtitle: "I provide property or professional services.",
    features: [
      "Showcase your business & services",
      "Reach more customers in your service areas",
      "Grow your business with enquiries",
    ],
    cta: "Create Business Account",
    caption: "Plans for property, builders, trades & professionals",
    showBusinessTypes: true,
  },
] as const;

export const AccountTypeScreen = ({
  onSelect,
}: {
  onSelect: (type: AccountType) => void;
}) => {
  return (
    <ScreenWrapper showBack={false} wide>
      <div className="flex flex-col w-full text-primary-brown">
        <span className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-[#E5532D]">
          JOIN BRIKSY
        </span>

        <h1 className="mt-[0.375rem] text-[1.625rem] sm:text-[1.875rem] font-medium leading-[1.15] tracking-[-0.025em] text-primary-brown">
          How would you like to use Briksy?
        </h1>

        <p className="mt-[0.5rem] text-[0.875rem] leading-[1.45] text-primary-light-brown max-w-[30rem]">
          Choose an account type to get started. You can always explore the whole
          platform once you&apos;re in.
        </p>

        <div className="mt-[1.375rem] grid grid-cols-1 md:grid-cols-2 gap-[1rem] w-full items-stretch">
          {ACCOUNT_OPTIONS.map((option) => {
            const HeaderIcon = option.icon;

            return (
              <button
                key={option.type}
                type="button"
                onClick={() => onSelect(option.type)}
                className="group flex flex-col text-left rounded-[1rem] border-[0.0625rem] border-[#E7E1DA] bg-white p-[0.875rem] sm:p-[1rem] hover:border-primary-brown/45 hover:shadow-[0_0.5rem_1.5rem_rgba(52,37,17,0.08)] transition-all cursor-pointer"
              >
                <span className="block w-full aspect-[16/8.6] rounded-[0.6875rem] overflow-hidden shrink-0">
                  <img
                    src={option.image}
                    alt={option.title}
                    className="block w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </span>

                <span className="mt-[1rem] flex items-center gap-[0.75rem]">
                  <span className="w-[2.75rem] h-[2.75rem] rounded-full bg-[#F5F1EC] text-primary-brown flex items-center justify-center shrink-0">
                    <HeaderIcon
                      className="w-[1.125rem] h-[1.125rem]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </span>

                  <span className="min-w-0">
                    <span className="block text-[1rem] sm:text-[1.0625rem] font-semibold leading-[1.25] text-primary-brown">
                      {option.title}
                    </span>
                    <span className="mt-[0.125rem] block text-[0.75rem] leading-[1.35] text-primary-light-brown">
                      {option.subtitle}
                    </span>
                  </span>
                </span>

                <span className="mt-[1rem] flex flex-col gap-[0.625rem] md:min-h-[6.25rem]">
                  {option.features.map((feature) => (
                    <span
                      key={feature}
                      className="flex items-start gap-[0.5rem] text-[0.8125rem] leading-[1.35] text-primary-brown"
                    >
                      <Check
                        className="w-[0.9375rem] h-[0.9375rem] mt-[0.125rem] shrink-0 text-[#E5532D]"
                        strokeWidth={2.25}
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </span>
                  ))}
                </span>

                <span className="mt-[1.125rem] w-full h-[2.75rem] rounded-[0.6875rem] bg-primary-brown group-hover:bg-[#281c0c] text-white inline-flex items-center justify-center gap-[0.5rem] px-[0.875rem] text-[0.8125rem] font-medium whitespace-nowrap transition-colors shrink-0">
                  <span>{option.cta}</span>
                  <ArrowRight
                    className="w-[1rem] h-[1rem] shrink-0"
                    aria-hidden="true"
                  />
                </span>

                <span className="mt-[0.75rem] block w-full text-center text-[0.6875rem] xl:text-[0.71875rem] font-medium leading-[1.35] text-primary-brown">
                  {option.caption}
                </span>

                {option.showBusinessTypes && (
                  <span className="mt-[0.875rem] pt-[0.875rem] border-t-[0.0625rem] border-[#EAE5DF] block w-full">
                    <span className="grid grid-cols-4">
                      {BUSINESS_TYPES.map(({ label, icon: TypeIcon }) => (
                        <span
                          key={label}
                          className="flex flex-col items-center text-center px-[0.25rem] gap-[0.3125rem] border-r-[0.0625rem] last:border-r-0 border-[#EAE5DF]"
                        >
                          <TypeIcon
                            className="w-[1.125rem] h-[1.125rem] text-[#E5532D] shrink-0"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span className="text-[0.625rem] xl:text-[0.6875rem] leading-[1.2] text-primary-brown/85">
                            {label}
                          </span>
                        </span>
                      ))}
                    </span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-[1.75rem] flex items-center gap-[0.75rem] w-full">
          <span className="h-[0.0625rem] flex-1 bg-[#EAE5DF]" aria-hidden="true" />
          <p className="text-[0.8125rem] text-primary-light-brown shrink-0">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-primary-brown underline underline-offset-[0.25rem] hover:text-primary-light-brown transition-colors"
            >
              Log in
            </Link>
          </p>
          <span className="h-[0.0625rem] flex-1 bg-[#EAE5DF]" aria-hidden="true" />
        </div>
      </div>
    </ScreenWrapper>
  );
};
