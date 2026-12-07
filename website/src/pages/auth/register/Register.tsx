import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthModalLayout } from "../shared";
import { PersonalRegister } from "./PersonalRegister";
import { AccountTypeScreen, type AccountType } from "./screens/AccountTypeScreen";

const Register = () => {
  const navigate = useNavigate();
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
        <PersonalRegister onBack={() => setAccountType(null)} />
      ) : (
        <AccountTypeScreen onSelect={handleSelect} />
      )}
    </AuthModalLayout>
  );
};

export default Register;
