export type NotificationGroup = { label: string; hint: string; types: string[] };

/** What a person can switch off, in their words, and the event codes behind it. */
export const BUSINESS_GROUPS: NotificationGroup[] = [
  {
    label: "Billing and plan",
    hint: "Payments, renewals, trial and plan changes",
    types: [
      "subscription_activated", "subscription_cancelled", "subscription_payment_succeeded", "subscription_payment_failed",
      "subscription_renewal_upcoming", "trial_ending", "trial_ended", "plan_changed", "plan_request_approved", "plan_request_rejected",
    ],
  },
  {
    label: "Review results",
    hint: "When Briksy approves or rejects something you submitted",
    types: [
      "property_approved", "property_rejected", "property_published", "property_archived", "property_republished",
      "builder_content_approved", "builder_content_rejected", "agent_profile_revoked", "agent_profile_reinstated", "abn_verified", "abn_rejected",
    ],
  },
  {
    label: "Enquiries and assignments",
    hint: "New enquiries, follow-ups, and work assigned to you",
    types: ["enquiry_assigned", "property_assigned", "inquiry_activity", "property_interest", "builder_enquiry_received", "builder_enquiry_follow_up_due"],
  },
  { label: "Orders", hint: "New orders and payment updates", types: ["order_created", "payment_status_changed", "payment_failed"] },
  { label: "Staff", hint: "Team members added or changed", types: ["admin_user_invited", "user_invited", "user_role_changed"] },
  { label: "Services", hint: "Services added, changed or removed", types: ["service_created", "service_updated", "service_deleted"] },
];

export const PLATFORM_GROUPS: NotificationGroup[] = [
  {
    label: "Payments and subscriptions",
    hint: "Payments, new plans and cancellations",
    types: ["subscription_activated", "subscription_cancelled", "subscription_payment_succeeded", "subscription_payment_failed"],
  },
  {
    label: "New content",
    hint: "Properties, projects and designs that businesses submit or publish",
    types: ["builder_content_submitted", "builder_content_published", "property_created", "property_submitted_for_review", "builder_project_submitted_for_review"],
  },
  { label: "New businesses", hint: "Sign-ups and new organisations", types: ["company_signup", "company_created", "organization_created"] },
  { label: "Sales enquiries", hint: "Pricing enquiries and plan requests", types: ["pricing_inquiry_created", "plan_request_created"] },
  { label: "Orders", hint: "New orders and payment updates", types: ["order_created", "payment_status_changed", "payment_failed"] },
  { label: "Services", hint: "Services added, changed or removed", types: ["service_created", "service_updated", "service_deleted"] },
  {
    label: "Platform changes",
    hint: "Team, coupons, settings and email templates",
    types: [
      "super_admin_created", "user_role_changed", "coupon_created", "coupon_updated", "coupon_activated", "coupon_deactivated", "coupon_expired",
      "setting_updated", "system_setting_changed", "email_template_created", "email_template_updated", "email_template_deleted",
    ],
  },
];
