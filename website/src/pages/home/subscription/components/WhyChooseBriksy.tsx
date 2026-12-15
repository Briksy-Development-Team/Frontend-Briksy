import { Calendar, MessageSquareText, Search, ShieldCheck } from 'lucide-react';

const WHY_CHOOSE_ITEMS = [
  {
    icon: Search,
    title: 'Get Discovered',
    description: 'Be found by people actively looking for your services.',
  },
  {
    icon: MessageSquareText,
    title: 'Receive Enquiries',
    description: 'Get direct enquiries through your Briksy business profile.',
  },
  {
    icon: ShieldCheck,
    title: 'Build Trust',
    description: 'Showcase your credentials, insurance, guarantees and work.',
  },
  {
    icon: Calendar,
    title: 'Simple Subscription',
    description: 'Predictable monthly pricing with no credits or hidden fees.',
  },
] as const;

export default function WhyChooseBriksy() {
  return (
    <section className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-20 py-10 md:py-14">
      <div className="text-left md:text-center max-w-2xl md:mx-auto">
        <h2 className="text-[1.75rem] md:text-[2.25rem] font-medium tracking-tight leading-tight text-primary-brown">
          Why Choose Briksy?
        </h2>
        <p className="mt-2.5 text-[0.875rem] md:text-[0.9375rem] text-primary-brown/80">
          More visibility, more enquiries and a stronger business presence in
          Australia&apos;s property ecosystem.
        </p>
      </div>

      {/* Mobile: single grouped card with dividers */}
      <div className="mt-6 rounded-[16px] border border-[#EDE8E4] bg-white divide-y divide-[#EDE8E4] md:hidden">
        {WHY_CHOOSE_ITEMS.map(({ icon: Icon, title, description }) => (
          <div key={title} className="p-4 flex items-start gap-3.5">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-[#896F55] text-white flex items-center justify-center">
              <Icon size={18} strokeWidth={1.8} />
            </div>
            <div className="flex flex-col min-w-0">
              <h3 className="text-[0.9375rem] font-medium leading-[22px] text-primary-brown">
                {title}
              </h3>
              <p className="mt-0.5 text-[0.8125rem] leading-[18px] text-primary-light-brown">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop: unchanged 4-card grid */}
      <div className="mt-8 hidden md:grid sm:grid-cols-2 xl:grid-cols-4 gap-3.5 w-full">
        {WHY_CHOOSE_ITEMS.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="bg-white rounded-[14px] border border-[#EDE8E4]/80 p-4 flex items-start gap-3 shadow-2xs"
          >
            <div className="h-9 w-9 shrink-0 rounded-full bg-[#896F55] text-white flex items-center justify-center">
              <Icon size={17} strokeWidth={1.8} />
            </div>
            <div className="flex flex-col min-w-0">
              <h3 className="text-[0.9375rem] font-medium leading-[22px] text-primary-brown">
                {title}
              </h3>
              <p className="mt-1 text-[0.8125rem] leading-[18px] text-primary-light-brown">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
