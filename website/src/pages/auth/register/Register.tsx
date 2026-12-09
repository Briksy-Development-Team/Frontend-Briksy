import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AuthModalLayout } from "../shared";
import { PersonalRegister } from "./PersonalRegister";
import { AccountTypeScreen, type AccountType } from "./screens/AccountTypeScreen";

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const referralCode = searchParams.get("ref")?.trim() || undefined;
  const [accountType, setAccountType] = useState<AccountType | null>(null);

  const handleSelect = (type: AccountType) => {
    if (type === "business") {
      navigate("/subs");
      return;
    }
    setAccountType(type);
  };

  return (
    <AuthModalLayout wide={accountType === null}>
      {accountType === "personal" ? (
        <PersonalRegister onBack={() => setAccountType(null)} referralCode={referralCode} />
      ) : (
        <AccountTypeScreen onSelect={handleSelect} />
      )}
    </AuthModalLayout>
  );
};

export default Register;
