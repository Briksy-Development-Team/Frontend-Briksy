import { Link } from 'react-router-dom';
import Appbg from '../../../../assets/pricing/cta.svg';

interface PricingCtaBannerProps {
  onTalkToTeam: () => void;
}

export default function PricingCtaBanner({ onTalkToTeam }: PricingCtaBannerProps) {
  return (
    <section
      className="relative w-full overflow-hidden rounded-[20px] bg-primary-brown bg-cover bg-center"
      style={{ backgroundImage: `url(${Appbg})` }}
    >

      <div className="relative z-10 px-6 sm:px-10 md:px-12 py-10 md:py-12 max-w-xl">
        <h2 className="text-[1.5rem] sm:text-[1.875rem] font-medium text-white leading-tight">
          Ready to Grow Your Business on Briksy?
        </h2>
        <p className="mt-2 text-[0.875rem] sm:text-[0.9375rem] text-white/80">
          Join Australia&apos;s connected property ecosystem today.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            to="/register"
            className="inline-flex items-center justify-center rounded-full bg-white px-6 py-2.5 text-[0.875rem] font-medium text-primary-brown hover:bg-[#F8F4EE] transition-colors"
          >
            Get Started Today
          </Link>

          <button
            type="button"
            onClick={onTalkToTeam}
            className="inline-flex items-center justify-center rounded-full border border-white/50 bg-transparent px-6 py-2.5 text-[0.875rem] font-medium text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            Talk to Our Team
          </button>
        </div>
      </div>
    </section>
  );
}
