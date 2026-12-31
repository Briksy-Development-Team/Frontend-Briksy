export interface AuthModel {
  api_token: string;
  user?: UserModel;
  refreshToken?: string;
  token_type?: string;
  abilities?: string[];
  permissions?: string[];
  enabled_modules?: string[];
  business_type?: string | null;
  category?: string | null;
  business_verification_status?: string | null;
  entitlements?: EntitlementModel;
}

export interface EntitlementModel {
  status: string;
  active: boolean;
  organization_id?: string | null;
  plan?: { id: string; name: string; family?: string | null; currency?: string; monthly_price?: number | null; yearly_price?: number | null } | null;
  subscription?: { id: string; status: string; billing_cycle?: string | null; current_period_start?: string | null; current_period_end?: string | null } | null;
  limits: Record<string, number | null>;
  usage?: Record<string, {
    used: number;
    limit: number | null;
    remaining: number | null;
    percentage: number;
  }>;
  usage_reset_at?: string | null;
  features: Record<string, { enabled: boolean; value: number | null; configured?: boolean }>;
  capabilities: Record<string, boolean>;
}

export interface AuthResponse {
  user: UserModel;
  token: string;
  token_type: string;
  abilities: string[];
}

export interface UserAddressModel {
  addressLine: string;
  city: string;
  state: string;
  postCode: string;
}

export interface UserCommunicationModel {
  email: boolean;
  sms: boolean;
  phone: boolean;
}

export interface UserEmailSettingsModel {
  emailNotification?: boolean;
  sendCopyToPersonalEmail?: boolean;
  activityRelatesEmail?: {
    youHaveNewNotifications?: boolean;
    youAreSentADirectMessage?: boolean;
    someoneAddsYouAsAsAConnection?: boolean;
    uponNewOrder?: boolean;
    newMembershipApproval?: boolean;
    memberRegistration?: boolean;
  };
  updatesFromKeenthemes?: {
    newsAboutKeenthemesProductsAndFeatureUpdates?: boolean;
    tipsOnGettingMoreOutOfKeen?: boolean;
    thingsYouMissedSindeYouLastLoggedIntoKeen?: boolean;
    newsAboutStartOnPartnerProductsAndOtherServices?: boolean;
    tipsOnStartBusinessProducts?: boolean;
  };
}

export interface UserSocialNetworksModel {
  linkedIn: string;
  facebook: string;
  twitter: string;
  instagram: string;
}

export interface UserModel {
  id: string;
  generated_id?: string | null;
  display_id?: string | null;
  username: string;
  password: string | undefined;
  first?: string;
  last?: string;

  email: string;
  first_name: string;
  last_name: string;
  fullname?: string;
  occupation?: string;
  companyName?: string;
  phone?: string;
  roles?: string[];
  permissions?: string[];
  business_type?: string | null;
  category?: string | null;
  business_verification_status?: string | null;
  subscription?: {
    organization_id?: string | null;
    plan_id?: string | null;
    status?: "trialing" | "active" | "expired" | "inactive";
    is_trial_active?: boolean;
    trial_started_at?: string | null;
    trial_ends_at?: string | null;
    subscription_activated_at?: string | null;
    has_briksy_exclusive_addon?: boolean;
    addons?: Array<{
      id?: string;
      addon_id?: string;
      quantity?: number;
      amount?: number | null;
      billing_cycle?: string | null;
      addon?: {
        id?: string;
        name?: string;
        slug?: string;
        feature_key?: string;
      } | null;
    }>;
    plan?: {
      id: string;
      name: string;
      price: number;
    } | null;
  };
  entitlements?: EntitlementModel;
  pic?: string;
  language?: "en" | "de" | "es" | "fr" | "ja" | "zh" | "ru";
  timeZone?: string;
  website?: "https://keenthemes.com";
  emailSettings?: UserEmailSettingsModel;
  auth?: AuthModel;
  communication?: UserCommunicationModel;
  address?: UserAddressModel;
  socialNetworks?: UserSocialNetworksModel;
}
