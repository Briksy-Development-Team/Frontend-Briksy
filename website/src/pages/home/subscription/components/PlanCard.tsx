// PlanCard.tsx
import { Check } from 'lucide-react';
import type { Plan } from '../types';

interface PlanCardProps {
  plan: Plan;
  onContact?: (plan: Plan) => void;
}

export default function PlanCard({ plan, onContact }: PlanCardProps) {
  const isPopular = Boolean(plan.popular);

  return (
    <>
      {/* Mobile card (< md) */}
      <article className="flex flex-col rounded-[16px] border border-[#EDE8E4] bg-white p-3.5 text-primary-brown shadow-2xs md:hidden">
        <div className={`rounded-[12px] p-4 ${isPopular ? 'bg-[#DFC9B1]' : 'bg-[#FAF5EE]'}`}>
          <div className="flex items-center gap-2.5">
            <h3 className="text-[18px] font-semibold leading-6">{plan.name}</h3>
            {plan.badge && (
              <span className="rounded-full bg-primary-brown px-2.5 py-0.5 text-[11px] font-medium text-white whitespace-nowrap">
                {plan.badge}
              </span>
            )}
          </div>

          {plan.price !== null && (
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-[32px] font-medium leading-none tracking-[-0.02em]">
                ${plan.price}
              </span>
              <span className="text-[13px] text-[#6B543E]">/month</span>
            </div>
          )}

          <p className="mt-1.5 text-[12px] leading-[18px] text-[#6B543E]">{plan.description}</p>
        </div>

        <ul className="flex flex-1 flex-col gap-2 px-1 py-4">
          {plan.highlights.map((item) => (
            <li key={item} className="flex items-center gap-2 text-[13px] text-primary-brown">
              <Check size={15} strokeWidth={2} className="shrink-0 text-primary-brown" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => onContact?.(plan)}
          className={`w-full cursor-pointer rounded-xl py-2.5 text-[13.5px] font-medium transition-colors ${
            isPopular
              ? 'bg-primary-brown text-white'
              : 'border border-[#EDE8E4] bg-white text-primary-brown'
          }`}
        >
          {plan.ctaLabel}
        </button>
      </article>

      {/* Desktop card (>= md, unchanged) */}
      <article
        className={`relative hidden md:flex flex-col rounded-[16px] border border-[#E5E3D8] p-6 shadow-xs ${isPopular
            ? "bg-primary-brown bg-[url('/plan-texture.png')] bg-cover text-[#F8F4EE]"
            : 'bg-white text-primary-brown'
          }`}
      >
        {plan.badge && (
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#E1CAB1] px-3.5 py-0.5 text-[11px] font-medium uppercase whitespace-nowrap text-primary-brown">
            {plan.badge}
          </span>
        )}

        <h3 className="text-[24px] leading-8 font-medium">{plan.name}</h3>
        <p className="mt-1.5 min-h-[59px] text-[12px] leading-[19.5px]">{plan.description}</p>

        {plan.price !== null && (
          <div className="mt-1.5 flex items-start gap-[7px]">
            <span className="text-[24px] leading-8 font-medium">$</span>
            <div className="flex items-end gap-1 font-bold">
              <span className="text-[44px] leading-none tracking-[-1.32px]">{plan.price}</span>
              <span className="text-[20px] leading-7">/months</span>
            </div>
          </div>
        )}

        <ul className="flex flex-1 flex-col gap-0.5 py-5">
          {plan.highlights.map((item) => (
            <li key={item} className="flex items-center gap-2 text-[14px] font-medium">
              <Check size={24} strokeWidth={1.25} className={`shrink-0 ${isPopular ? '' : 'text-[#C4A27F]'}`} />
              {item}
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => onContact?.(plan)}
          className="w-full cursor-pointer rounded-full border border-[#EBEBEB] bg-white py-2.5 text-[14px] font-medium text-primary-brown"
        >
          {plan.ctaLabel}
        </button>
      </article>
    </>
  );
}
