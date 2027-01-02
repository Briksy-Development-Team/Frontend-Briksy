import { useEffect, useRef, useState, type ComponentType } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

import { useAuth } from "../../../auth/AuthContext";
import {
  clearPendingFavoriteAction,
  readPendingFavoriteAction,
} from "../../../auth/auth.intent";

import { AuthModalLayout, type LoginScreenProps, type Screen } from "../shared";

import { LoginScreen } from "./LoginScreen";
import { ForgotScreen } from "./ForgotScreen";
import { LinkSentScreen } from "./LinkSentScreen";
import { NewPasswordScreen } from "./NewPasswordScreen";
import { UpdatedScreen } from "./UpdatedScreen";

const LOGIN_SCREENS: Record<
  Screen,
  ComponentType<LoginScreenProps>
> = {
  login: LoginScreen,
  forgot: ForgotScreen,
  "link-sent": LinkSentScreen,
  "new-password": NewPasswordScreen,
  updated: UpdatedScreen,
};

const Login = () => {
  const { isAuthenticated, isBootstrapping, isSeeker } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const redirectingRef = useRef(false);
  const [params] = useSearchParams();
  const isResetPage = location.pathname === "/reset-password";
  const resetToken = isResetPage ? (params.get("token") ?? "") : "";
  const [email, setEmail] = useState(isResetPage ? (params.get("email") ?? "") : "");
  const [screen, setScreen] = useState<Screen>(
    isResetPage ? (resetToken && email ? "new-password" : "forgot") : "login",
  );

  const go = (next: Screen) => {
    // Leave the used reset link behind, so a refresh does not reopen it.
    if (next === "login" && isResetPage) navigate("/login", { replace: true });
    setScreen(next);
  };

  const fromPath =
    (location.state as { from?: string } | null)?.from ?? "/account/profile";
  const Screen = LOGIN_SCREENS[screen] || LoginScreen;

  useEffect(() => {
    if (
      isResetPage ||
      isBootstrapping ||
      !isAuthenticated ||
      !isSeeker ||
      redirectingRef.current
    ) {
      return;
    }

    redirectingRef.current = true;

    const pending = readPendingFavoriteAction();

    const finish = async (): Promise<void> => {
      try {
        if (pending?.type === "favorite" && pending.targetId) {
          clearPendingFavoriteAction();

          navigate(pending.fromPath ?? fromPath, { replace: true });

          return;
        }

        navigate(fromPath, { replace: true });
      } catch (error) {
        console.error("Failed to complete pending seeker action.", error);

        navigate(fromPath, { replace: true });
      }
    };

    void finish();
  }, [fromPath, isResetPage, isAuthenticated, isSeeker, isBootstrapping, navigate]);

  return (
    <AuthModalLayout>
      <Screen go={go} email={email} setEmail={setEmail} resetToken={resetToken} />
    </AuthModalLayout>
  );
};

export default Login;
