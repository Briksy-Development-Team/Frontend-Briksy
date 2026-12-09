// PlanCard.tsx
import { CheckCircle } from 'lucide-react';
import type { Plan } from '../types';

interface PlanCardProps {
  plan: Plan;
  onContact?: (plan: Plan) => void;
}

export default function PlanCard({ plan, onContact }: PlanCardProps) {
  const isPopular = Boolean(plan.popular);

  return (
    <article
      className={`relative flex flex-col items-center text-center rounded-[16px] px-5 pt-7 pb-6 transition-shadow ${
        isPopular
          ? 'bg-[#E2C5AA] shadow-[0_12px_30px_rgba(52,37,17,0.14)]'
          : 'bg-white border border-[#EDE8E4] shadow-xs hover:shadow-md'
      }`}
    >
      {/* Badge */}
      {plan.badge && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#E1CAB1] border border-white/80 px-3.5 py-0.5 text-[0.6875rem] font-medium uppercase tracking-[0.06em] text-primary-brown whitespace-nowrap shadow-2xs">
          {plan.badge}
        </span>
      )}

      {/* Name & description */}
      <h3 className="text-[1.375rem] font-medium text-primary-brown">{plan.name}</h3>
      <p
        className={`mt-1.5 text-[0.8125rem] min-h-[42px] max-w-[230px] leading-relaxed ${
          isPopular ? 'text-primary-brown/85' : 'text-primary-light-brown'
        }`}
      >
        {plan.description}
      </p>

      {plan.price !== null && (
        <div className="mt-4 flex items-end justify-center gap-1">
          <span className="text-[1.875rem] font-semibold text-primary-brown leading-none">
            ${plan.price}
          </span>
          <span className="text-xs text-primary-brown/75 mb-0.5">/month</span>
        </div>
      )}

      <button
        type="button"
        onClick={() => onContact?.(plan)}
        className={`mt-5 w-full py-2.5 rounded-full text-[0.875rem] font-medium transition-all duration-200 cursor-pointer ${
          isPopular
            ? 'bg-white text-primary-brown hover:bg-white/90 shadow-2xs'
            : 'bg-white border border-[#EDE8E4] text-primary-brown hover:bg-primary-brown hover:text-white hover:border-primary-brown'
        }`}
      >
        {plan.ctaLabel}
      </button>

      <ul className="mt-5 flex flex-col items-center gap-2.5 w-full">
        {plan.highlights.map((item, i) => (
          <li key={i} className="flex items-center justify-center gap-2 text-[0.8125rem] text-primary-brown">
            <CheckCircle size={15} className="shrink-0 text-primary-brown/75" strokeWidth={1.8} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
