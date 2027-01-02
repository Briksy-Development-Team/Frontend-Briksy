import { useState } from 'react';
import { accountErrorMessage, requestPasswordReset } from '../../../api/auth/account.api';
import { type LoginScreenProps, ScreenWrapper, Field, Btn, AuthHeader } from '../shared';

export const ForgotScreen = ({ go, email, setEmail }: LoginScreenProps) => {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (sending) return;
    if (!email) return setError('Email is required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError('Enter a valid email address');
    setSending(true);
    try {
      await requestPasswordReset(email.trim());
      go('link-sent');
    } catch (requestError) {
      setError(accountErrorMessage(requestError));
      setSending(false);
    }
  };

  return (
    <ScreenWrapper
      onBack={() => go('login')}
      className="w-full pb-8 flex flex-col gap-[1.5rem] mx-auto text-primary-brown"
    >
      <AuthHeader title="Forgot your password?" subtitle="Enter your email and we'll send a link to reset your password." />
      <div className="flex flex-col gap-[0.75rem]">
        <Field label="Email Address" type="email" placeholder="you@example.com" value={email} onChange={e => { setEmail(e.target.value); setError(''); }} error={error} onKeyDown={e => { if (e.key === 'Enter') void submit(); }} />
      </div>
      <Btn onClick={() => void submit()} disabled={sending}>{sending ? 'Sending...' : 'Send reset link'}</Btn>
    </ScreenWrapper>
  );
};
