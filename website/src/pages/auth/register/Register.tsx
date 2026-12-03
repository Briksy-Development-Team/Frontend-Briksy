import { useState } from "react";
import { AuthModalLayout } from "../shared";
import { BusinessRegister } from "./BusinessRegister";
import { PersonalRegister } from "./PersonalRegister";
import { AccountTypeScreen, type AccountType } from "./screens/AccountTypeScreen";

const Register = () => {
  const [accountType, setAccountType] = useState<AccountType | null>(null);

  return (
    <AuthModalLayout>
      {accountType === "personal" && <PersonalRegister onBack={() => setAccountType(null)} />}
      {accountType === "business" && <BusinessRegister onBack={() => setAccountType(null)} />}
      {accountType === null && <AccountTypeScreen onSelect={setAccountType} />}
    </AuthModalLayout>
  );
};

export default Register;
