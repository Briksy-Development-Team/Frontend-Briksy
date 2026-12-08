import { useState } from "react";
import { DetailsScreen } from "./screens/DetailsScreen";
import { PreferencesScreen } from "./screens/PreferencesScreen";
import { WelcomeScreen } from "./screens/WelcomeScreen";

export type RegisterStep = "details" | "preferences" | "welcome";

export const PersonalRegister = ({ onBack, referralCode }: { onBack: () => void; referralCode?: string }) => {
  const [step, setStep] = useState<RegisterStep>("details");

  if (step === "preferences") return <PreferencesScreen go={setStep} />;
  if (step === "welcome") return <WelcomeScreen />;
  return <DetailsScreen go={setStep} onBack={onBack} referralCode={referralCode} />;
};
