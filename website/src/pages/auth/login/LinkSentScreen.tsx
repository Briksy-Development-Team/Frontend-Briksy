import { useEffect, useState } from 'react';
import { accountErrorMessage, requestPasswordReset } from '../../../api/auth/account.api';
import {
  type LoginScreenProps,
  ScreenWrapper,
  Btn,
  IconBubble,
  AuthHeader,
} from "../shared";

// The server sends at most one link a minute.
const RESEND_SECONDS = 60;

export const LinkSentScreen = ({ go, email }: LoginScreenProps) => {
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [error, setError] = useState('');

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  const resend = async () => {
    setSeconds(RESEND_SECONDS);
    setError('');
    try {
      await requestPasswordReset(email.trim());
    } catch (requestError) {
      setError(accountErrorMessage(requestError));
    }
  };

  return (
  <ScreenWrapper
    onBack={() => go('forgot')}
    className="w-full pb-8 flex flex-col gap-[1.125rem] lg:gap-[1.5rem] mx-auto text-primary-brown"
  >
    <span className="hidden lg:flex">
      {" "}
      <IconBubble>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--color-primary-light-brown)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M2 7l10 7 10-7" />
        </svg>
      </IconBubble>
    </span>

    <AuthHeader
      title="Check your email"
      subtitle={`If ${email.trim()} has a Briksy account, we sent it a reset link. It expires in 30 minutes and can only be used once.`}
    />

    <span className="bg-cream rounded-[0.875rem] p-2 space-y-2">
      <p>Didn't arrive?</p>
      <p>
        Check your spam folder, and make sure you used the address you signed up
        with.
      </p>
    </span>
    <Btn onClick={() => go("login")}>Back to Login</Btn>

    <div className='text-[0.875rem] text-primary-light-brown text-center w-full'>
      {seconds > 0 ? (
        <>Resend link in {seconds} seconds</>
      ) : (
        <button type="button" onClick={() => void resend()} className="underline cursor-pointer hover:text-primary-brown">Resend link</button>
      )}
      {error && <p role="alert" className="mt-2 text-red-600">{error}</p>}
    </div>

  </ScreenWrapper>
  );
};
