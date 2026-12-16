import { ArrowRight, Check } from 'lucide-react';
import Bgimage from '../../../../assets/footer/bgimage.svg';
import Heroimage from '../../../../assets/footer/heroimage.svg';
import HandMockup from '../../../../assets/pricing/phonehand.svg';
import Messages from "../../../../assets/icons/message.svg"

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
    <section className="relative flex w-full items-center overflow-hidden bg-[#F8F4EE] max-w-[1920px] mx-auto lg:h-[50vh]">
      {/* Background image + cream gradient from the left (desktop only) */}
      <img src={Bgimage} alt="" className="absolute inset-0 hidden size-full object-cover md:block" />
      <div className="absolute inset-0 hidden bg-[linear-gradient(70.67deg,#F8F4EE_37.1%,rgba(248,244,238,0)_100%)] md:block" />

      {/* Laptop + phone (desktop only) */}
      <img
        src={Heroimage}
        alt=""
        className="absolute bottom-0 right-0 hidden h-full max-w-[60%] object-contain object-right-bottom lg:block"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1920px] px-4 pt-8 pb-0 sm:px-8 md:py-20 lg:px-[110px]">
        <div className="flex max-w-[486px] flex-col gap-5 md:gap-6">
          <div className="flex flex-col items-start text-left gap-3">
            <span className="w-fit rounded-full bg-primary-bleach px-3 py-1 text-xs md:text-sm uppercase tracking-[0.03em] text-primary-brown font-medium">
              Briksy for Business
            </span>

            <h1 className="text-[2rem] font-bold leading-[1.18] tracking-[-0.03em] text-primary-brown md:text-[2.75rem] md:leading-[58px]">
              Get Discovered.
              <br />
              Grow Your Business.
            </h1>

            <p className="text-[0.9375rem] leading-6 md:text-base md:leading-7 text-primary-brown/85 md:text-primary-brown">
              Showcase your expertise, build trust with verified credentials and
              receive genuine enquiries — with one simple monthly subscription.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-start gap-x-5 gap-y-2.5 md:gap-x-6 md:gap-y-3">
            {HERO_HIGHLIGHTS.map((label) => (
              <div key={label} className="flex items-center gap-2 text-xs md:text-sm tracking-[0.02em] text-primary-brown">
                <span className="flex size-[20px] md:size-[22px] shrink-0 items-center justify-center rounded-full bg-primary-bleach">
                  <Check size={13} strokeWidth={2.5} />
                </span>
                {label}
              </div>
            ))}
          </div>

          <div className="flex flex-col md:flex-row md:flex-wrap items-stretch md:items-center justify-start gap-3 md:gap-4">
            <button
              type="button"
              onClick={onExplorePlans}
              className="inline-flex w-full md:w-auto cursor-pointer items-center justify-center gap-2 rounded-xl md:rounded-full bg-primary-brown px-6 py-3.5 md:py-3 text-sm font-medium text-[#F8F4EE] transition-colors hover:bg-[#4a361a]"
            >
              Explore Business Plans
              <ArrowRight size={18} />
            </button>

            <button
              type="button"
              onClick={onTalkToTeam}
              className="inline-flex w-full md:w-auto cursor-pointer items-center justify-center gap-2 rounded-xl md:rounded-full border border-[#EDE8E4] md:border-primary-brown bg-white md:bg-transparent px-6 py-3.5 md:py-3 text-sm font-medium text-primary-brown transition-colors hover:bg-white/60"
            >
              {/* <MessageSquareText size={18} /> */}
              <img src={Messages} alt="" />
              Talk to Our Team
            </button>
          </div>

          <img
            src={HandMockup}
            alt=""
            className="mx-auto mt-2 w-[250px] object-contain md:hidden"
          />
        </div>
      </div>
    </section>
  );
}