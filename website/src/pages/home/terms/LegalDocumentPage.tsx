import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../auth/AuthContext';
import FraudBanner from '../../../components/custom/FraudBanner';

export interface LegalSection {
  id: string;
  title: string;
  body?: string;
  bulletHeading?: string;
  bullets?: string[];
  footer?: string | null;
}

export interface LegalCrossLink {
  category: string;
  title: string;
  description: string;
  to: string;
}

export interface LegalDocumentProps {
  lastUpdated: string;
  title: string;
  intro: string[];
  sections: LegalSection[];
  legalLinks: LegalCrossLink[];
  fraudBannerText?: string;
}

export default function LegalDocumentPage({
  lastUpdated,
  title,
  intro,
  sections,
  legalLinks,
  fraudBannerText,
}: LegalDocumentProps) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <main className="min-h-screen bg-[#F8F4EE] md:mt-20 font-helvetica text-primary-brown">
      <div className="w-full max-w-[1920px] mx-auto px-[3%] py-3 border-b border-white-100">
        <p className="text-[0.75rem] text-primary-light-brown">
          Last Updated: {lastUpdated}
        </p>
      </div>

      <div className="w-full max-w-[1920px] mx-auto flex gap-12 px-[5%] pt-8 pb-20">
        <div className="flex-1 min-w-0">
          <h1 className="text-[1.75rem] md:text-[2.25rem] font-medium leading-tight mb-6">
            {title}
          </h1>

          <div className="space-y-2 mb-8">
            {intro.map((paragraph, index) => (
              <p key={index} className="text-[0.9rem] text-primary-light-brown leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>

          {sections.map((section, i) => (
            <section
              key={section.id}
              id={section.id}
              className="border-b border-white-100 py-8"
            >
              <h2 className="text-[1.125rem] font-semibold mb-3">{`${i + 1}. ${section.title}`}</h2>

              {section.body && (
                <p className="text-[0.9rem] text-primary-light-brown leading-relaxed mb-3">
                  {section.body}
                </p>
              )}

              {section.bulletHeading && (
                <p className="text-[0.9rem] font-medium text-primary-brown mb-2">
                  {section.bulletHeading}
                </p>
              )}

              {section.bullets && (
                <ul className="space-y-1.5 mb-3">
                  {section.bullets.map((item, bi) => (
                    <li key={bi} className="flex items-start gap-2 text-[0.875rem] text-primary-light-brown">
                      <span className="mt-1.5 w-1 h-1 rounded-full bg-primary-light-brown shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.footer && (
                <p className="text-[0.875rem] text-primary-light-brown leading-relaxed">
                  {section.footer}
                </p>
              )}
            </section>
          ))}

          <div className="mt-8 space-y-0">
            {legalLinks.map((link) => (
              <div key={link.title} className="py-5 border-b border-white-100">
                <p className="text-[0.7rem] text-primary-light-brown uppercase tracking-wider mb-1">
                  {link.category}
                </p>
                <Link
                  to={link.to}
                  className="text-[0.9375rem] font-medium text-primary-brown hover:underline text-left"
                >
                  {link.title}
                </Link>
                <p className="mt-1 text-[0.8125rem] text-primary-light-brown leading-relaxed">
                  {link.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 w-full flex items-center justify-center">
            <FraudBanner text={fraudBannerText} />
          </div>
        </div>

        <aside className="hidden lg:block w-[280px] shrink-0">
          <div className="sticky top-[6rem] border border-white-100 rounded-xl p-4 bg-white shadow-sm mb-6">
            <p className="text-[0.9rem] font-medium text-primary-brown mb-0.5">
              Get help with your reservations, account, and more.
            </p>
            {!isAuthenticated && (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="mt-3 w-full bg-primary-brown text-white rounded-xl py-2.5 text-[0.875rem] font-medium hover:opacity-90 transition cursor-pointer"
              >
                Login or Sign up
              </button>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
