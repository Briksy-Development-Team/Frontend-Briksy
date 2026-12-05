import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import personalAccountImg from '../../../../assets/login/personal-account.png';
import businessAccountImg from '../../../../assets/login/business-account.png';
import { ScreenWrapper } from '../../shared';

export type AccountType = 'personal' | 'business';

const ACCOUNT_OPTIONS = [
  {
    type: 'personal' as AccountType,
    image: personalAccountImg,
    title: 'Personal Account',
    description: ["I'm looking for property", 'or services.'],
    cta: 'Create Personal Account',
    caption: 'Free',
  },
  {
    type: 'business' as AccountType,
    image: businessAccountImg,
    title: 'Business Account',
    description: ['I provide property or', 'professional services.'],
    cta: 'Create Business Account',
    caption: 'Business Plan Available',
  },
] as const;

export const AccountTypeScreen = ({ onSelect }: { onSelect: (type: AccountType) => void }) => {
  return (
    <ScreenWrapper showBack={false}>
      <div className="my-auto flex flex-col items-center py-4 text-primary-brown">
        <h2 className="text-[1.5rem] sm:text-[1.75rem] font-medium text-center leading-tight tracking-[-0.02em]">
          How would you like to use Briksy ?
        </h2>

        <p className="mt-2.5 text-[0.75rem] sm:text-[0.8125rem] text-center text-primary-light-brown leading-relaxed max-w-[350px]">
          Choose an account type to get started. You can always explore the whole platform once you&apos;re in.
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full">
          {ACCOUNT_OPTIONS.map((option) => (
            <button
              key={option.title}
              type="button"
              onClick={() => onSelect(option.type)}
              className="group flex flex-col items-center text-center rounded-[16px] border border-[#EDE8E4] bg-white p-2.5 pb-4 hover:border-primary-brown/40 hover:shadow-sm transition-all cursor-pointer"
            >
              <div className="w-full aspect-[250/133] rounded-[11px] overflow-hidden">
                <img
                  src={option.image}
                  alt={option.title}
                  className="block w-full h-full object-cover"
                />
              </div>

              <span className="mt-3.5 text-[1rem] font-medium text-primary-brown leading-tight">
                {option.title}
              </span>

              <span className="mt-1.5 text-[0.75rem] leading-[1.35] text-primary-light-brown min-h-[2rem]">
                {option.description[0]}
                <br />
                {option.description[1]}
              </span>

              <span className="mt-3.5 w-full h-[42px] rounded-[0.75rem] bg-primary-brown group-hover:bg-[#281c0c] text-white inline-flex items-center justify-center gap-1.5 px-3 text-[0.78rem] font-medium whitespace-nowrap transition-colors">
                <span>{option.cta}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </span>

              <span className="mt-2.5 text-[0.75rem] text-primary-light-brown">
                {option.caption}
              </span>
            </button>
          ))}
        </div>

        <p className="mt-6 text-[0.8125rem] text-primary-light-brown">
          Already have an Account?{' '}
          <Link
            to="/login"
            className="text-primary-brown underline underline-offset-4 hover:text-primary-light-brown transition-colors"
          >
            Login
          </Link>
        </p>
      </div>
    </ScreenWrapper>
  );
};
