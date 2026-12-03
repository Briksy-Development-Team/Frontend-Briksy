import { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import SmoothCollapse from './SmoothCollapse';

const PRICING_FAQS = [
  {
    question: 'Does Briksy charge per lead or enquiry?',
    answer: 'No. Your monthly subscription covers direct enquiries without per-lead charges or commission fees.',
  },
  {
    question: 'Can I upgrade or downgrade my plan?',
    answer: 'Yes. You can change your subscription plan at any time from your account billing settings.',
  },
  {
    question: 'Is business verification required?',
    answer: 'Yes. Businesses submit their ABN and relevant licence or insurance details so homeowners can trust verified profiles.',
  },
  {
    question: 'Can I cancel my subscription?',
    answer: 'Yes. You can cancel your subscription at any time with no lock-in contracts or cancellation fees.',
  },
  {
    question: 'Can I choose the suburbs where my business appears?',
    answer: 'Yes. You can select the suburbs and service areas covered by your business based on your plan.',
  },
  {
    question: 'Are the prices inclusive of GST?',
    answer: 'All subscription prices are listed in AUD, with applicable GST clearly shown during checkout.',
  },
] as const;

export default function PricingFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleItem = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <h2 className="text-[1.375rem] md:text-[1.625rem] font-medium text-[#222222] tracking-tight">
          Frequently Asked Questions
        </h2>

        <Link
          to="/help-support"
          className="inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-[#8B6F54] hover:text-primary-brown transition-colors"
        >
          <span>View All FAQs</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-start">
        {PRICING_FAQS.map((item, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={item.question}
              className="rounded-[14px] border border-[#EDE8E4] bg-white shadow-2xs overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleItem(index)}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-[0.875rem] font-medium text-primary-brown hover:bg-[#FAF8F5]/60 transition-colors cursor-pointer"
              >
                <span>{item.question}</span>
                <ChevronDown
                  size={16}
                  className={`shrink-0 text-primary-brown/75 transition-transform duration-300 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <SmoothCollapse open={isOpen}>
                <div className="px-5 pb-4 text-[0.8125rem] leading-relaxed text-primary-light-brown">
                  {item.answer}
                </div>
              </SmoothCollapse>
            </div>
          );
        })}
      </div>
    </section>
  );
}
