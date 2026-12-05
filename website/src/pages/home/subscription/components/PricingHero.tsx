import { ArrowRight, Check, MessageSquareText } from 'lucide-react';

const HERO_HIGHLIGHTS = [
  'No pay-per-lead',
  'Verified businesses',
  'Grow your visibility',
] as const;

interface PricingHeroProps {
  onExplorePlans: () => void;
  onTalkToTeam: () => void;
}

export default function PricingHero({ onExplorePlans, onTalkToTeam }: PricingHeroProps) {
  return (
    <section className="relative w-full overflow-hidden bg-[#F8F4EE]">
      <div
        aria-hidden="true"
        className="hidden lg:block absolute inset-y-0 right-0 w-[55%] bg-gradient-to-l from-[#E2CBB3]/35 via-[#EFE7DC]/40 to-transparent pointer-events-none"
      />

      <div className="relative z-10 w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-20 py-12 md:py-20">
        <div className="max-w-[560px] flex flex-col gap-5">
          <span className="inline-flex w-fit items-center rounded-full bg-primary-bleach px-3.5 py-1 text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-primary-brown">
            Briksy for Business
          </span>

          <h1 className="text-[2.25rem] sm:text-[2.875rem] lg:text-[3.375rem] font-medium leading-[1.08] tracking-[-0.02em] text-primary-brown">
            Get Discovered.
            <br />
            Grow Your Business.
          </h1>

          <p className="text-[0.9375rem] md:text-[1.0625rem] leading-[1.6] text-primary-brown/85 max-w-[500px]">
            Showcase your expertise, build trust with verified credentials and
            receive genuine enquiries — with one simple monthly subscription.
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-1">
            {HERO_HIGHLIGHTS.map((label) => (
              <div
                key={label}
                className="flex items-center gap-2 text-[0.875rem] text-primary-brown"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-bleach/80 text-primary-brown">
                  <Check size={12} strokeWidth={2.5} />
                </span>
                <span>{label}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onExplorePlans}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary-brown px-6 py-3 text-[0.875rem] font-medium text-[#F8F4EE] hover:bg-[#4a361a] transition-colors cursor-pointer"
            >
              <span>Explore Business Plans</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={onTalkToTeam}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-primary-brown/25 bg-white/80 px-6 py-3 text-[0.875rem] font-medium text-primary-brown hover:bg-white transition-colors cursor-pointer"
            >
              <MessageSquareText size={16} />
              <span>Talk to Our Team</span>
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}
