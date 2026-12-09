import { useId } from "react";
import { Link } from "react-router-dom";
import Logo from "../../assets/logo/loaderbg.svg";
import Insta from "../../assets/icons/instas.svg";
import Face from "../../assets/icons/face.svg";
import Whats from "../../assets/icons/whats.svg";
import Linkd from "../../assets/icons/Linkedin.svg";
import Xs from "../../assets/icons/x.svg";
import FooterTiles from "./FooterTiles";

const legalLinks = [
    { label: "Terms & Conditions", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Cookie Policy", href: "/cookie-policy" },
];

const footerLinks = [
    {
        title: "For your business",
        links: [
            { label: "Search professionals & properties", href: "/result?type=all" },
            { label: "List your business", href: "/register" },
            { label: "Builder profiles", href: "/builders" },
            { label: "Agency profiles", href: "/agents" },
            { label: "Commercial properties", href: "/commercials" },
            { label: "Pricing", href: "/subs" },
        ],
    },
    {
        title: "Company",
        links: [
            { label: "How verification works", href: "/how-we-verify" },
            { label: "About Briksy", href: "/company-details" },
            { label: "Blog", href: "/blogs" },
            { label: "Help Centre", href: "/help-support" },
            //   { label: "Careers [ optional ]", href: "/careers" },
        ],
    },
    {
        title: "Legal",
        links: legalLinks,
    },
];

const socialLinks = [
    { name: "Instagram", icon: Insta, href: "https://instagram.com" },
    { name: "Facebook", icon: Face, href: "https://facebook.com" },
    { name: "Whatsapp", icon: Whats, href: "https://web.whatsapp.com/" },
    { name: "X", icon: Xs, href: "https://x.com/" },
    { name: "LinkedIn", icon: Linkd, href: "https://linkedin.com" },
];

const Footer = () => {
    const emailId = useId();

    return (
        <footer className="font-helvetica bg-[#F8F4EE]  ">
            <div className="relative border-t border-[#C2B4AA] py-3  md:py-5">
                {/* tiles first = behind the text and logo */}
                <FooterTiles />

                <div className="pointer-events-none relative grid gap-8 px-2 sm:px-4 lg:px-6 max-w-[1920px] mx-auto lg:grid-cols-[minmax(0,22rem)_auto] xl:grid-cols-[minmax(0,24.5rem)_auto] lg:justify-between">
                    {/* left: newsletter subscription and socials */}
                    <div className="order-2 lg:order-1 flex flex-col gap-[1rem] w-full min-w-0 max-w-[24.5rem]">
                        {/* ponytail: UI-only with native email validation; wire submit POST and inline status when endpoint exists */}
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                e.currentTarget.reset();
                            }}
                            className="pointer-events-auto flex flex-col gap-[0.625rem]"
                        >
                            <label htmlFor={emailId} className="text-[0.875rem] text-[#372a18]">
                                Let’s stay in touch
                            </label>
                            <div className="flex items-center gap-[0.625rem]">
                                <input
                                    id={emailId}
                                    name="email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    placeholder="yourmail@gmail.com"
                                    className="min-w-0 flex-1 h-[2.75rem] rounded-[0.5rem] bg-white px-[0.875rem] text-[1rem] sm:text-[0.875rem] text-[#372a18] placeholder:text-[#8a6e55] focus-visible:outline-2 focus-visible:outline-[#372a18]"
                                />
                                <button
                                    type="submit"
                                    className="h-[2.75rem] shrink-0 rounded-full bg-[#372a18] px-[1.375rem] text-[0.875rem] font-medium text-white hover:bg-[#4b3a22] transition-colors cursor-pointer"
                                >
                                    Subscribe
                                </button>
                            </div>
                        </form>

                        <div className="flex flex-col gap-[0.75rem]">
                            <h3 className="text-[0.9375rem] font-medium text-[#372a18]">Connect</h3>
                            <div className="flex items-center gap-[0.875rem]">
                                {socialLinks.map((social) => (
                                    <a
                                        key={social.name}
                                        href={social.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={social.name}
                                        className="pointer-events-auto opacity-85 hover:opacity-100 transition-opacity"
                                    >
                                        <img loading="lazy" src={social.icon} alt="" className="w-[1.25rem] h-[1.25rem]" />
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* right: link columns */}
                    <div className="order-1 lg:order-2 grid min-w-0 grid-cols-2 gap-6 md:grid-cols-[auto_auto_auto] md:justify-start md:gap-x-8 lg:gap-x-6 xl:gap-x-[4.5rem]">
                        {footerLinks.map((column) => (
                            <div key={column.title}>
                                <h4 className="font-bold text-primary-light-brown lg:text-[1.125rem] text-[0.875rem] mb-2">
                                    {column.title}
                                </h4>

                                <ul className="space-y-1">
                                    {column.links.map((item) => (
                                        <li key={item.label}>
                                            <Link
                                                to={item.href}
                                                className="pointer-events-auto text-[0.875rem] text-wrap xl:text-nowrap text-primary-brown lg:text-[1rem] hover:text-[#A6632F] transition-colors"
                                            >
                                                {item.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="pointer-events-none relative mt-10 max-w-[1920px] mx-auto lg:mt-20 px-2 sm:px-4 lg:px-6  ">
                    <img
                        loading="lazy"
                        src={Logo}
                        alt="Briksy"
                        className="w-full sm:w-[19.9363rem] sm:h-[6.2138rem] lg:w-[33rem] lg:h-[11.6297rem]"
                    />
                </div>
            </div>

            <div className=" flex flex-col gap-3 border-t border-[#E6DFD6] py-4 text-[0.75rem] px-2 sm:px-4 lg:px-6 max-w-[1920px] mx-auto md:text-[0.875rem] sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-primary-brown">
                    {legalLinks.map((item) => (
                        <Link
                            key={item.label}
                            to={item.href}
                            className="hover:text-[#A6632F] transition-colors"
                        >
                            {item.label}
                        </Link>
                    ))}
                </div>

                <span className="text-black">© 2026 Briksy Pty Ltd. All Rights Reserved.</span>
            </div>
        </footer>
    );
};

export default Footer;
