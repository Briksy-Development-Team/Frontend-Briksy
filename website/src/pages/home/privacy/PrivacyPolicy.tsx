import LegalDocumentPage, { type LegalCrossLink, type LegalSection } from '../terms/LegalDocumentPage';

const LAST_UPDATED = 'April 2026';

const SECTIONS: LegalSection[] = [
  {
    id: 'collect',
    title: 'Information We Collect',
    body: 'BRIKSY Pty Ltd collects information needed to connect buyers, renters, renovators, and investors with verified builders, agents, property owners, commercial providers, and tradespeople across Australia.',
    bulletHeading: 'Depending on how you use BRIKSY, we collect:',
    bullets: [
      'Account details — Name, email address, phone number, and authentication credentials when you create a personal or business account.',
      'Search & location preferences — Saved properties, saved professionals, search queries (including AI-assisted searches), suburb selections, and language settings.',
      'Enquiries & communications — Project briefs, inspection requests, callback details, and messages sent to property listers or service professionals.',
      'Business verification & billing — Company name, ABN, licence or insurance verification records, and subscription billing details for business plans.',
      'Technical & usage data — Device type, browser metadata, IP-derived region, and cookie preferences used to keep the platform secure and responsive.',
    ],
    footer: 'You can browse public listings without an account, though enquiries, saved collections, and business subscriptions require registration.',
  },
  {
    id: 'use',
    title: 'How We Use Your Information',
    body: 'We use your personal information to operate BRIKSY, verify marketplace participants, and make your property or project journey simpler.',
    bullets: [
      'Match your property, renovation, or commercial searches with relevant listings and verified local professionals.',
      'Forward your direct enquiries and contact requests to the builders, agents, property owners, or tradespeople you choose to contact.',
      'Verify business credentials (such as ABN, licences, and insurance) to promote trust and reduce fraudulent listings.',
      'Process business plan subscriptions, invoices, and customer support requests.',
      'Improve search relevance, send alerts for saved searches or enquiries, and prevent spam or unauthorised access.',
    ],
    footer: null,
  },
  {
    id: 'sharing',
    title: 'How Information Is Shared',
    body: 'Your details are only shared where necessary to deliver your requested connections or operate the platform safely.',
    bullets: [
      'With professionals & listers — When you submit an enquiry, inspection request, or booking, your contact details and message are shared directly with that business or property contact.',
      'With service providers — Trusted hosting, payment processing, analytics, and notification providers acting on our instructions under strict confidentiality.',
      'For legal & safety compliance — When required by Australian law, court order, or to protect users and prevent fraud.',
    ],
    footer: 'BRIKSY does not sell your personal information to third-party data brokers.',
  },
  {
    id: 'choices',
    title: 'Your Privacy Choices & Controls',
    body: 'You stay in control of how your data is used to personalise BRIKSY and how we communicate with you.',
    bullets: [
      'Personalisation settings — Control suggested professionals, listing and enquiry updates, and marketing emails from your account Privacy settings.',
      'Cookie preferences — Manage non-essential cookies via our Cookie Policy and consent controls at any time.',
      'Access, correction & deletion — Request access to, correction of, or deletion of your personal information under the Australian Privacy Principles.',
    ],
    footer: null,
  },
  {
    id: 'security',
    title: 'Security & Data Retention',
    body: 'We use administrative, technical, and access safeguards designed to protect your account details, enquiries, and business verification records.',
    bullets: [
      'Account credentials and subscription transactions are transmitted over encrypted connections.',
      'We retain personal information only for as long as needed to run your account, support active enquiries, comply with tax or legal rules, and resolve disputes.',
    ],
    footer: null,
  },
  {
    id: 'contact',
    title: 'Contact & Privacy Enquiries',
    body: 'If you have questions about this Privacy Policy or wish to exercise your privacy rights under the Privacy Act 1988 (Cth), please contact us.',
    bullets: [
      'Briksy Pty Ltd — Town Hall House, Level 2, 456 Kent Street, Sydney NSW 2000, Australia.',
      'For account, verification, or privacy support, visit the BRIKSY Help Centre at any time.',
    ],
    footer: null,
  },
];

const LEGAL_LINKS: LegalCrossLink[] = [
  {
    category: 'Legal terms',
    title: 'Terms & Conditions',
    description: 'Review the rules governing your use of the BRIKSY platform, listings, and business subscriptions.',
    to: '/terms',
  },
  {
    category: 'Legal terms',
    title: 'Cookie Policy',
    description: 'Learn how BRIKSY uses cookies for session security, preferences, and site performance.',
    to: '/cookie-policy',
  },
  {
    category: 'Marketplace safety',
    title: 'How verification works',
    description: 'See how BRIKSY checks business ABN, licence, and insurance details to protect homeowners and clients.',
    to: '/how-we-verify',
  },
];

const PrivacyPolicy = () => (
  <LegalDocumentPage
    lastUpdated={LAST_UPDATED}
    title="BRIKSY — Privacy Policy"
    intro={[
      'Welcome to BRIKSY. This Privacy Policy explains how Briksy Pty Ltd collects, uses, stores, and shares your information across the BRIKSY website, mobile app, and marketplace services.',
      'We are committed to protecting your privacy in accordance with Australian privacy standards whenever you search properties, hire professionals, or manage a BRIKSY business profile.',
    ]}
    sections={SECTIONS}
    legalLinks={LEGAL_LINKS}
    fraudBannerText="To protect your personal details and avoid scams, only share sensitive information through verified BRIKSY enquiry channels."
  />
);

export default PrivacyPolicy;
