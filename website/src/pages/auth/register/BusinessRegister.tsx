import { AuthHeader, ScreenWrapper } from "../shared";

export const BusinessRegister = ({ onBack }: { onBack: () => void }) => (
  <ScreenWrapper onBack={onBack}>
    <div className="my-auto py-8">
      <AuthHeader
        title="Business Account"
        subtitle="Business account registration will be available soon."
      />
    </div>
  </ScreenWrapper>
);
