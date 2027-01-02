import { useRef, useEffect, type InputHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Globe } from 'lucide-react';
import gsap from 'gsap';
import Brandpanel from '../../assets/login/loginleft.png';
import BriksyLogo from '../../assets/logo/briksy.svg';
import appleIcon from '../../assets/login/apple.svg';
import googleIcon from '../../assets/login/google.svg';
import { useIsMobileApp } from '../../utils/platform';
import { type RegisterStep } from './register/PersonalRegister';

export const AuthBackButton = ({
  onBack,
  className = "",
}: {
  onBack?: () => void;
  className?: string;
}) => {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => (onBack ? onBack() : navigate(-1))}
      className={`flex items-center gap-2 text-[0.875rem] font-medium text-primary-brown hover:text-primary-light-brown transition-colors cursor-pointer self-start ${className}`}
      aria-label="Back"
    >
      <ArrowLeft className="w-4 h-4 stroke-[2]" />
      <span>Back</span>
    </button>
  );
};

const AUTH_PANEL_HIGHLIGHTS = [
  {
    lines: ['AI powered', 'property search.'],
    icon: (
      <svg viewBox="0 0 24 24" className="w-[1.125rem] h-[1.125rem]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12.8 4.4a6.8 6.8 0 1 0 4.6 9.1" />
        <path d="m15.6 15.8 3.9 3.9" />
        <path d="M17.8 3.2c.35 1.8.85 2.3 2.7 2.65-1.85.35-2.35.85-2.7 2.65-.35-1.8-.85-2.3-2.65-2.65 1.8-.35 2.3-.85 2.65-2.65Z" />
      </svg>
    ),
  },
  {
    lines: ['Search in', '10 languages.'],
    icon: <Globe className="w-[1.125rem] h-[1.125rem]" strokeWidth={1.7} aria-hidden="true" />,
  },
  {
    lines: ['Briksy Exclusive', 'offers.'],
    icon: (
      <svg viewBox="0 0 24 24" className="w-[1.125rem] h-[1.125rem]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11.6 3.5H5.5a2 2 0 0 0-2 2v6.1a2 2 0 0 0 .59 1.41l7.9 7.9a2 2 0 0 0 2.82 0l6.1-6.1a2 2 0 0 0 0-2.82l-7.9-7.9a2 2 0 0 0-1.41-.59Z" />
        <circle cx="7.4" cy="7.4" r="1" fill="currentColor" stroke="none" />
        <path d="M12.8 10.3v4.4" />
        <circle cx="10.4" cy="12.5" r="0.8" fill="currentColor" stroke="none" />
        <circle cx="15.2" cy="12.5" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
] as const;

/**
 * Shared modal container for all Auth screens (Login, Forgot, Reset, and Register flow).
 * Left side is identical across all screens, right side supports internal scroll.
 */
export const AuthModalLayout = ({
  children,
  wide = false,
}: {
  children: ReactNode;
  wide?: boolean;
}) => {
  const isApp = useIsMobileApp();

  return (
    <div
      className={`flex items-start sm:items-center justify-center lg:p-4 font-helvetica bg-white ${isApp
          ? 'h-screen'
          : 'h-[100dvh] lg:h-auto lg:min-h-screen pt-20 lg:pt-24 lg:pb-6'
        }`}
    >
      <div
        className={`
          flex
          rounded-none lg:rounded-[1.5rem]
          lg:shadow-[0_1.5rem_3.75rem_0_rgba(52,37,17,0.3)]
          shadow-none
          overflow-hidden
          w-full
          ${wide ? 'lg:max-w-[72rem]' : 'lg:max-w-[60rem]'}
          lg:bg-white
          mx-auto
          origin-center
          lg:min-h-[min(50rem,calc(100dvh-7.5rem))]
          h-full
          lg:h-[min(50rem,calc(100dvh-7.5rem))]
        `}
      >
        {/* Left panel - identical across Login and Register */}
        <aside
          aria-label="Briksy highlights"
          className="relative shrink-0 hidden lg:flex flex-col justify-between w-[23.875rem] px-[2.25rem] py-[2.25rem] overflow-hidden bg-ink-black text-white"
        >
          <img
            src={Brandpanel}
            alt=""
            className="absolute inset-0 block w-full h-full object-cover object-[76%_center] select-none pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,6,4,0.65)_0%,rgba(7,6,4,0.32)_42%,rgba(7,6,4,0)_74%)] pointer-events-none"
          />

          <img
            src={BriksyLogo}
            alt="Briksy — Buy, Build, Connect"
            className="relative z-10 block h-[3.875rem] w-auto self-start select-none"
          />

          <div className="relative z-10 my-auto flex flex-col gap-[1.375rem] py-[1rem]">
            <div className="flex flex-col gap-[1rem]">
              <h2 className="text-[2.125rem] font-normal leading-[1.12] tracking-[-0.02em] text-white">
                Your Property
                <br />
                Journey,
                <br />
                <span className="text-tan">all in one place.</span>
              </h2>
              <span
                aria-hidden="true"
                className="block w-[2.75rem] h-[0.1875rem] rounded-full bg-tan"
              />
            </div>

            <ul className="flex flex-col gap-[1.25rem] pt-[0.25rem]">
              {AUTH_PANEL_HIGHLIGHTS.map(({ lines, icon }) => (
                <li key={lines[0]} className="flex items-center gap-[0.9375rem]">
                  <span className="h-[2.625rem] w-[2.625rem] shrink-0 rounded-full bg-hazel-dark/90 border-[0.0625rem] border-camel-soft/25 text-white flex items-center justify-center">
                    {icon}
                  </span>
                  <span className="text-[0.9375rem] font-medium leading-[1.3] text-white">
                    {lines[0]}
                    <br />
                    {lines[1]}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative z-10 inline-flex items-center gap-[0.625rem] self-start rounded-full border-[0.0625rem] border-tan/65 bg-ink-black/15 backdrop-blur-[0.25rem] px-[1.375rem] py-[0.5625rem] text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-white/95 select-none">
            <span>BUY</span>
            <span aria-hidden="true">·</span>
            <span>BUILD</span>
            <span aria-hidden="true">·</span>
            <span>CONNECT</span>
          </div>
        </aside>

        {/* Right panel with internal scroll */}
        <main
          data-lenis-prevent
          className="flex-1 flex flex-col justify-center items-center min-h-0 h-full overflow-hidden"
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export const ScreenWrapper = ({
  children,
  className = '',
  onBack,
  showBack = true,
  hasSticky = false,
  wide = false,
}: {
  children: ReactNode;
  className?: string;
  onBack?: () => void;
  showBack?: boolean;
  hasSticky?: boolean;
  wide?: boolean;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const arr = Array.isArray(children) ? children : [children];
  const sticky = hasSticky ? arr[0] : null;
  const content = hasSticky ? arr.slice(1) : arr;
  const horizontalPad = wide
    ? 'px-[1.25rem] sm:px-[2rem] lg:px-[2rem] xl:px-[2.5rem]'
    : 'px-6 lg:px-12';

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        Array.from(ref.current!.children),
        { x: 36, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.4, ease: 'power3.out', stagger: 0.08, clearProps: 'all' }
      );
    }, ref.current);
    return () => ctx.revert();
  }, []);

  return (
    <div
      className={`flex flex-col flex-1 h-full min-h-0 overflow-hidden ${wide ? 'max-w-none' : 'max-w-[40rem]'
        } w-full mx-auto text-primary-brown relative ${className}`}
    >
      {showBack && (
        <div className={`${horizontalPad} pt-6 pb-2 shrink-0`}>
          <AuthBackButton onBack={onBack} />
        </div>
      )}
      {sticky && (
        <div className={`sticky top-0 z-10 ${horizontalPad} pt-2 pb-2 shrink-0 bg-white/95 backdrop-blur-sm`}>
          {sticky}
        </div>
      )}
      <div
        ref={ref}
        data-lenis-prevent
        className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${horizontalPad} ${wide ? 'py-[1.5rem] lg:py-[2rem]' : 'py-3'
          } flex flex-col gap-4 no-scrollbar`}
      >
        {content}
      </div>
    </div>
  );
};

export const AuthHeader = ({ title, subtitle }: { title: string; subtitle: string }) => (
  <div className="flex flex-col items-center gap-4 ">
    <h2 className="lg:text-[1.5rem] text-[1.875rem] font-medium text-center text-primary-brown leading-[1.2] tracking-[-0.03em]">{title}</h2>
    <p className="text-[0.875rem] text-center lg:text-start lg:text-[0.75rem] text-primary-light-brown">{subtitle}</p>
  </div>
);

export const Field = ({ label, error, children, ...props }: { label: string; error?: string; children?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) => (
  <div className="flex flex-col gap-2 mb-3 lg:mb-0 w-full">
    <label className="text-sm font-medium text-primary-brown">{label}</label>
    <div className="relative">
      <input {...props} className={`w-full border rounded-[0.375rem] px-3 py-3 text-sm text-primary-brown placeholder:text-primary-light-brown outline-none transition-colors ${error ? 'border-red-400' : 'border-slate-muted-border focus:border-primary-brown'} ${props.className ?? ''}`} />
      {children}
    </div>
    {error && <p className="text-[0.688rem] text-red-500">{error}</p>}
  </div>
);

export const Btn = ({ children, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...props} className={`w-full bg-primary-brown text-white-100 font-medium rounded-full py-[0.5rem] h-[3.125rem] transition-colors cursor-pointer hover:bg-dark-bark disabled:opacity-70 ${className}`}>{children}</button>
);

export const StepIndicator = ({ step, go }: { step: number; go?: (s: RegisterStep) => void }) => (
  <div className="flex flex-col gap-1">
    <div className="flex gap-1.5">
      {[1, 2].map(i => <div key={i} className={`h-[0.1875rem] flex-1 rounded-full ${i <= step ? 'bg-primary-brown' : 'bg-sand'}`} />)}
    </div>
    <div className="flex justify-between text-[0.7rem] text-primary-light-brown">
      <span>Step {step} of 2</span>
      {step === 2 && go && <button onClick={() => go('welcome')} className="text-primary-brown underline hover:opacity-75 cursor-pointer">Skip for now</button>}
    </div>
  </div>
);

// Used by login screens
export const IconBubble = ({ children }: { children: ReactNode }) => (
  <div className="w-11 h-11 rounded-full bg-cream flex items-center justify-center">{children}</div>
);

export const RuleItem = ({ met, label }: { met: boolean; label: string }) => (
  <div className="flex items-center gap-2.5 text-xs select-none transition-colors" style={{ color: met ? 'var(--color-primary-brown)' : 'var(--color-taupe)' }}>
    <span className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200 ${met ? 'bg-primary-brown border-primary-brown text-white' : 'border-sand bg-white'}`}>
      {met && (
        <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
          <path d="M1.5 4l2 2 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
    <span className={met ? 'font-medium text-primary-brown' : 'text-primary-light-brown'}>{label}</span>
  </div>
);

export const SocialAuthButtons = ({ title = 'Or continue with', showLabel = false }: { title?: string; showLabel?: boolean }) => (
  <div className="flex flex-col gap-3.5">
    {title && <p className="text-center text-sm text-primary-light-brown">{title}</p>}
    <div className="flex items-center gap-3 w-full">
      {[
        { src: appleIcon, name: 'Apple' },
        { src: googleIcon, name: 'Google' },
      ].map(({ src, name }) => (
        <button
          key={name}
          type="button"
          aria-label={`Continue with ${name}`}
          className="flex-1 h-[3.125rem] border border-muted-brown rounded-full flex items-center justify-center gap-2 hover:bg-cream/60 transition-colors cursor-pointer text-sm font-medium text-primary-brown"
        >
          <img src={src} alt={name} className="w-[1.375rem] h-[1.40625rem]" />
          {showLabel && <span>{name}</span>}
        </button>
      ))}
    </div>
    <Link
      to="/"
      className="self-center pt-1 text-sm font-medium text-primary-light-brown hover:text-primary-brown hover:underline underline-offset-4 transition-colors"
    >
      Back to Home
    </Link>
  </div>
);

export type Screen = 'login' | 'forgot' | 'link-sent' | 'new-password' | 'updated';

export type LoginScreenProps = {
  go: (screen: Screen) => void;
  /** The address a reset link was requested for. */
  email: string;
  setEmail: (email: string) => void;
  /** Empty when the page was not opened from a reset email. */
  resetToken: string;
};
