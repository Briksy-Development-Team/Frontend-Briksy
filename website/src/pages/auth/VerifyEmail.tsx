import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { accountErrorMessage, resendVerification, verifyEmail } from "../../api/auth/account.api";
import { AuthHeader, AuthModalLayout, Btn, Field, ScreenWrapper } from "./shared";

type State = "checking" | "confirmed" | "failed" | "sent";

const VerifyEmail = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [state, setState] = useState<State>("checking");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const id = params.get("id") ?? "";
  const expires = params.get("expires") ?? "";
  const signature = params.get("signature") ?? "";

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        if (!id || !expires || !signature) throw new Error("incomplete link");
        await verifyEmail({ id, expires, signature });
        if (active) setState("confirmed");
      } catch (requestError) {
        if (!active) return;
        setMessage(id && expires && signature ? accountErrorMessage(requestError) : "This link is incomplete.");
        setState("failed");
      }
    };
    void run();
    return () => { active = false; };
  }, [id, expires, signature]);

  const resend = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError("Enter a valid email address");
    try {
      await resendVerification(email.trim());
      setState("sent");
    } catch (requestError) {
      setError(accountErrorMessage(requestError));
    }
  };

  return (
    <AuthModalLayout>
      <ScreenWrapper key={state} onBack={() => navigate("/login")} className="w-full pb-8 mx-auto">
        {state === "checking" && <AuthHeader title="Confirming your email" subtitle="This will only take a moment." />}
        {state === "confirmed" && <AuthHeader title="Email confirmed" subtitle="Thank you. Your email address is now verified." />}
        {state === "sent" && <AuthHeader title="Check your email" subtitle="If that address still needs confirming, we have sent a new link." />}
        {state === "failed" && (
          <>
            <AuthHeader title="We couldn't confirm your email" subtitle={`${message} Enter your email to get a new link.`} />
            <Field label="Email Address" type="email" placeholder="you@example.com" value={email} error={error} onChange={(e) => { setEmail(e.target.value); setError(""); }} />
            <Btn onClick={() => void resend()}>Send a new link</Btn>
          </>
        )}
        {(state === "confirmed" || state === "sent") && <Btn onClick={() => navigate("/login")}>Go to Login</Btn>}
      </ScreenWrapper>
    </AuthModalLayout>
  );
};

export default VerifyEmail;
