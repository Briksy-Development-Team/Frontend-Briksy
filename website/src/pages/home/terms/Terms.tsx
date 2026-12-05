import LegalDocumentPage, { type LegalCrossLink, type LegalSection } from './LegalDocumentPage';

const LAST_UPDATED = 'April 2026';

const SECTIONS: LegalSection[] = [
  {
    id: 'about',
    title: 'About BRIKSY',
    body: 'BRIKSY is a digital platform designed to connect people involved in the property journey.',
    bulletHeading: 'Depending on your needs, BRIKSY allows you to:',
    bullets: [
      'Buy — Discover and enquire about properties.',
      'Build — Find builders, trades, and property professionals.',
      'Connect — Connect with businesses, agents and independent professionals.',
      'Sell — Promote properties and connect with potential buyers.',
      'Find Professionals — Discover property-related services and specialists.',
      'Commercial — Explore commercial property and related services.',
      'Questions — Access property-related information and resources.',
      'Blogs — Read educational and industry-related content.',
    ],
    footer:
      'BRIKSY acts primarily as a platform that facilitates connections between users and property-related businesses or professionals.',
  },
  {
    id: 'accounts',
    title: 'User Accounts',
    body: 'Certain BRIKSY features require you to create an account.',
    bulletHeading: 'When creating an account, you agree to:',
    bullets: [
      'Provide accurate and up-to-date information about your properties.',
      'Keep your login credentials secure and confidential.',
      'Do not share your account with anyone else.',
      'Update your personal information promptly when it changes.',
      'Notify BRIKSY immediately if you suspect any unauthorised access to your account.',
    ],
    footer: 'You are responsible for activity carried out through your account.',
  },
  {
    id: 'listings',
    title: 'Listings & Content',
    body: 'All content submitted to BRIKSY must be accurate, lawful, and not misleading.',
    bullets: [
      'Listings must reflect genuine properties or services.',
      'Images and descriptions must be owned or licensed by you.',
      'BRIKSY reserves the right to remove any content that violates our guidelines.',
      'Fraudulent or misleading listings may result in account suspension.',
    ],
    footer: null,
  },
  {
    id: 'subscriptions',
    title: 'Subscriptions & Payments',
    body: 'Paid plans are billed monthly. You may cancel at any time with access continuing until the end of the billing period.',
    bullets: [
      'BRIKSY reserves the right to change pricing with 30 days notice.',
      'Refunds are assessed on a case-by-case basis.',
      'Downgrading may remove access to certain features immediately.',
    ],
    footer: null,
  },
  {
    id: 'liability',
    title: 'Limitation of Liability',
    body: 'To the maximum extent permitted by Australian law, BRIKSY is not liable for any indirect, incidental, or consequential damages arising from your use of the platform.',
    bullets: [
      'Our total liability shall not exceed amounts paid in the preceding 12 months.',
      'We do not guarantee the accuracy of third-party listings.',
      'BRIKSY is not a party to any transaction between users.',
    ],
    footer: null,
  },
  {
    id: 'law',
    title: 'Governing Law',
    body: 'These Terms are governed by the laws of New South Wales, Australia.',
    bullets: [
      'Disputes shall be resolved in the courts of New South Wales.',
      'If any provision is found invalid, the remaining provisions continue in full force.',
    ],
    footer: null,
  },
];

const LEGAL_LINKS: LegalCrossLink[] = [
  {
    category: 'Legal terms',
    title: 'Privacy Policy',
    description: 'Please review our Privacy Policy.',
    to: '/privacy-policy',
  },
  {
    category: 'Legal terms',
    title: 'Cookie Policy',
    description: 'Learn how BRIKSY uses cookies and similar technologies to run and personalise your experience.',
    to: '/cookie-policy',
  },
  {
    category: 'Community policy',
    title: 'Protecting your privacy',
    description:
      "BRIKSY's commitment to protecting your privacy applies both when you use BRIKSY online and when you engage with professionals. Find out more about our privacy policies and principles.",
    to: '/privacy-policy',
  },
];

const Terms = () => (
  <LegalDocumentPage
    lastUpdated={LAST_UPDATED}
    title="BRIKSY — Terms & Conditions"
    intro={[
      'Welcome to BRIKSY. These Terms & Conditions govern your access to and use of the BRIKSY website, application, marketplace, and related services.',
      'By accessing or using BRIKSY, you agree to these Terms. If you do not agree with these Terms, please do not use the platform.',
    ]}
    sections={SECTIONS}
    legalLinks={LEGAL_LINKS}
  />
);

export default Terms;
