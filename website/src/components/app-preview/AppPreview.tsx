import Apppreview from "../../assets/utils/apppreview.svg";
import Appbg from "../../assets/utils/appbg.png";
import Play from "../../assets/icons/Playstore.svg";
import Apple from "../../assets/icons/apple.svg";

const APP_STORE_URL = "#";
const GOOGLE_PLAY_URL = "#";

const STORE_BUTTONS = [
  {
    href: APP_STORE_URL,
    icon: Apple,
    eyebrow: "Download on the",
    title: "App Store",
    uppercaseEyebrow: false,
  },
  {
    href: GOOGLE_PLAY_URL,
    icon: Play,
    eyebrow: "Get it on",
    title: "Google Play",
    uppercaseEyebrow: true,
  },
];

const StoreButtons = () => (
  <div className="flex gap-[0.625rem] sm:gap-3">
    {STORE_BUTTONS.map(({ href, icon, eyebrow, title, uppercaseEyebrow }) => (
      <a
        key={title}
        href={href}
        className="flex items-center gap-[0.5rem] bg-white border border-black rounded-[0.5rem] sm:rounded-md py-[0.4375rem] px-[0.625rem] sm:py-2 sm:px-3"
      >
        <img
          src={icon}
          alt=""
          className="w-[1.125rem] h-[1.125rem] sm:w-5 sm:h-5 text-black shrink-0"
        />
        <span className="flex flex-col leading-none text-black">
          <span
            className={`text-[0.5rem] xl:text-[0.5625rem]${
              uppercaseEyebrow ? " uppercase" : ""
            }`}
          >
            {eyebrow}
          </span>
          <span className="text-[0.875rem] sm:text-[1rem] xl:text-[1.125rem] text-nowrap font-medium">
            {title}
          </span>
        </span>
      </a>
    ))}
  </div>
);

const AppPreview = () => {
  return (
    <>
      <div
        className="sm:hidden w-[90%] max-w-[26rem] mx-auto rounded-[1.75rem] bg-[#372a18] bg-cover bg-center overflow-hidden"
        style={{ backgroundImage: `url(${Appbg})` }}
      >
        <div className="relative w-full aspect-[63/34] overflow-hidden border-b border-[#7f664d]/80">
          <img
            src={Apppreview}
            alt="Briksy app preview"
            className="absolute -right-[15%] top-[2.5%] w-[85%] max-w-none h-auto pointer-events-none select-none"
          />
        </div>

        <div className="flex flex-col items-start px-[1.375rem] pt-[1.375rem] pb-[1.5rem] text-left">
          <span className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-[#bd9d7c]">
            GET THE APP
          </span>

          <h2 className="mt-[0.875rem] text-[clamp(1.375rem,6.4vw,1.625rem)] font-medium tracking-[-0.025em] leading-[1.15] text-white">
            Download Briksy Today
          </h2>

          <p className="mt-[0.75rem] text-[0.9375rem] leading-[1.45] text-[#e1cab1]">
            Find trusted builders, discover verified properties and manage your
            real estate journey in one place.
          </p>

          <div className="mt-[1.375rem]">
            <StoreButtons />
          </div>
        </div>
      </div>

      <div className="mx-auto hidden sm:flex w-full max-w-[120rem] px-4 md:px-8 justify-center items-center">
        <div className="relative w-full h-[18.75rem] lg:h-[20rem] xl:h-[30rem] rounded-3xl border border-[#e2cbb3] overflow-hidden">
          <div
            className="absolute inset-y-[10%] left-[5%] lg:left-[10%] right-[15%] rounded-3xl bg-cover bg-center flex flex-col justify-center gap-6 md:gap-8 px-6 md:px-10 lg:px-14 py-6 z-0"
            style={{ backgroundImage: `url(${Appbg})` }}
          >
            <div className="flex flex-col gap-2 text-[#f8f4ee]">
              <h2 className="text-2xl xl:text-[3.625rem] leading-tight">
                Download Briksy Today
              </h2>
              <p className="text-xs xl:text-[1rem] opacity-80 max-w-xs lg:max-w-md">
                Find trusted builders, discover verified properties, and manage
                your real estate journey all in one place.
              </p>
            </div>

            <StoreButtons />
          </div>

          <img
            src={Apppreview}
            alt="Briksy app preview"
            className="absolute top-0 right-0 h-full w-[45%] md:w-[38%] object-cover z-10"
          />
        </div>
      </div>
    </>
  );
};

export default AppPreview;
