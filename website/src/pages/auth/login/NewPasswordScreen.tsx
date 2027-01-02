import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { accountErrorMessage, resetPassword } from '../../../api/auth/account.api';
import { clearStoredAuth } from '../../../auth/auth.storage';
import { type LoginScreenProps, ScreenWrapper, Field, Btn, AuthHeader, RuleItem } from '../shared';

export const NewPasswordScreen = ({ go, email, resetToken }: LoginScreenProps) => {
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      await resetPassword({ token: resetToken, email }, pw);
      // The server has signed this account out everywhere, here included.
      clearStoredAuth();
      go('updated');
    } catch (requestError) {
      setError(accountErrorMessage(requestError));
      setSaving(false);
    }
  };

  const checks: [string, boolean][] = [
    ['At least 10 characters', pw.length >= 10],
    ['One number or symbol', /[\d\W]/.test(pw)],
    ['Passwords match', pw.length > 0 && pw === confirm],
  ];

  return (
    <ScreenWrapper
      onBack={() => go('login')}
      className="w-full pb-8 flex flex-col gap-[1.5rem] mx-auto text-primary-brown"
    >
      <AuthHeader title="Set a new password" subtitle="Choose something you don't use anywhere else." />

      <div className="flex flex-col gap-[0.75rem]">
        <Field
          label="Password"
          type={showPw ? 'text' : 'password'}
          placeholder="••••••••"
          value={pw}
          onChange={e => setPw(e.target.value)}
        >
          <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-[0.75rem] top-1/2 -translate-y-1/2 text-taupe hover:text-[primary-brown] transition-colors">
            {showPw ? <EyeOff className="w-[1.25rem] h-[1.25rem]" /> : <Eye className="w-[1.25rem] h-[1.25rem]" />}
          </button>
        </Field>
        <Field
          label="Confirm password"
          type={showConfirm ? 'text' : 'password'}
          placeholder="••••••••"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
        >
          <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-[0.75rem] top-1/2 -translate-y-1/2 text-taupe hover:text-[primary-brown] transition-colors">
            {showConfirm ? <EyeOff className="w-[1.25rem] h-[1.25rem]" /> : <Eye className="w-[1.25rem] h-[1.25rem]" />}
          </button>
        </Field>
      </div>

      <div className="flex flex-col gap-2">
        {checks.map(([label, met]) => (
          <RuleItem key={label} label={label} met={met} />
        ))}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}{' '}
          <button type="button" onClick={() => go('forgot')} className="underline cursor-pointer">Request a new link</button>
        </p>
      )}

      <Btn onClick={() => void save()} disabled={saving || !checks.every(([, met]) => met)}>
        {saving ? 'Saving...' : 'Save new password'}
      </Btn>
    </ScreenWrapper>
  );
};