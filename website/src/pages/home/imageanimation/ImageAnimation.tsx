import { useEffect, useRef, useState } from "react";
import LeftVisual from "./Transition";
import { lenisInstance } from "../../../lenis";
import BuyIcon from "../../../assets/icons/category/houselightbrown.svg";
import BuildIcon from "../../../assets/icons/category/build.svg";
import ConnectIcon from "../../../assets/icons/category/connectlightbrown.svg";
import BuyPhoto from "../../../assets/home/process/perople.png";
import BuildPhoto from "../../../assets/comunity/bagbg.svg";
import ConnectPhoto from "../../../assets/about/imagebigtwo.svg";

type StepId = "BUY" | "BUILD" | "CONNECT";

interface JourneyStep {
  key: StepId;
  icon: string;
  title: string;
  desc: string;
  action: string;
  label: string;
  mobileDesc: string;
  mobileAction: string;
  photo: string;
  categoryId: string;
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    key: "BUY",
    icon: BuyIcon,
    title: "Find your place.",
    desc: "Discover properties that fit your lifestyle and next move.",
    action: "Start Searching",
    label: "Buy",
    mobileDesc: "Discover properties that match your next move.",
    mobileAction: "Start searching",
    photo: BuyPhoto,
    categoryId: "buy",
  },
  {
    key: "BUILD",
    icon: BuildIcon,
    title: "Bring your plans to life.",
    desc: "Explore builders to turn your vision into reality.",
    action: "Explore Builders",
    label: "Build",
    mobileDesc: "Find trusted builders for your next project.",
    mobileAction: "Explore builders",
    photo: BuildPhoto,
    categoryId: "builders",
  },
  {
    key: "CONNECT",
    icon: ConnectIcon,
    title: "Find your people.",
    desc: "Connect with agents, trades and property professionals.",
    action: "Find Professionals",
    label: "Connect",
    mobileDesc: "Meet agents, trades and property professionals.",
    mobileAction: "Find professionals",
    photo: ConnectPhoto,
    categoryId: "traders",
  },
];

const MOBILE_GLYPH: Record<StepId, string> = {
  BUY: "M8 1Q8 8 15 8Q8 8 8 15Q8 8 1 8Q8 8 8 1Z",
  BUILD: "",
  CONNECT: "M2.5 2.5H13.5L8 7.8Z M8 8.2L13.5 13.5H2.5Z",
};

/** Renders the warm terracotta icon for each mobile journey card. */
function StepGlyph({ stepKey }: { stepKey: StepId }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className="h-[0.9375rem] w-[0.9375rem] shrink-0 text-[#9A4D31]"
      aria-hidden="true"
    >
      {stepKey === "BUILD" ? (
        <path
          d="M8 1.5V14.5M1.5 8H14.5M3.4 3.4L12.6 12.6M12.6 3.4L3.4 12.6"
          stroke="currentColor"
          strokeWidth="1.65"
        />
      ) : (
        <path d={MOBILE_GLYPH[stepKey]} fill="currentColor" />
      )}
    </svg>
  );
}

const ImageAnimation = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isMdUp, setIsMdUp] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 48rem)").matches
  );

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 48rem)");
    const onChange = () => setIsMdUp(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  const handleSelectTabAndScroll = (categoryId: string) => {
    window.dispatchEvent(
      new CustomEvent("briksy:select-hero-tab", { detail: { categoryId } })
    );

    if (lenisInstance.current) {
      lenisInstance.current.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (!isMdUp) {
    return (
      <section className="w-full bg-[#F8F4EE] px-[1.5rem] pt-[2.5rem] font-helvetica">
        <div className="mx-auto flex w-full max-w-[26rem] flex-col items-center">
          <p className="text-center text-[0.75rem] font-medium uppercase tracking-[0.06em] text-[#7C5F42]">
            HOW BRIKSY WORKS
          </p>
          <h2 className="mt-[0.625rem] text-center text-[1.625rem] font-medium leading-[1.18] tracking-[-0.025em] text-primary-brown">
            One journey.
            <br />
            Three simple ways to start.
          </h2>

          <div className="mt-[1.75rem] flex w-full flex-col gap-[0.875rem]">
            {JOURNEY_STEPS.map((step) => (
              <button
                key={step.key}
                type="button"
                onClick={() => handleSelectTabAndScroll(step.categoryId)}
                className="flex w-full cursor-pointer items-center gap-[0.875rem] rounded-[1.25rem] border border-[#E8E2DC] bg-white p-[0.75rem] text-left"
              >
                <img
                  src={step.photo}
                  alt={step.label}
                  className="h-[6.5rem] w-[6.5rem] shrink-0 rounded-[0.875rem] object-cover"
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-center gap-[0.375rem]">
                    <StepGlyph stepKey={step.key} />
                    <span className="text-[1.0625rem] font-medium leading-[1.2] text-primary-brown">
                      {step.label}
                    </span>
                  </div>
                  <p className="mt-[0.3125rem] text-[0.8125rem] leading-[1.35] text-[#7C5F42]">
                    {step.mobileDesc}
                  </p>
                  <span className="mt-[0.625rem] inline-flex items-center gap-[0.375rem] text-[0.8125rem] font-medium leading-none text-primary-brown">
                    <span>{step.mobileAction}</span>
                    <svg
                      viewBox="0 0 14 10"
                      fill="none"
                      className="h-[0.625rem] w-[0.875rem] shrink-0"
                      aria-hidden="true"
                    >
                      <path
                        d="M1 5H12.5M9 1.5L12.5 5L9 8.5"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <div
      ref={sectionRef}
      className="relative flex flex-col xl:flex-row h-auto xl:h-[70vh] my-auto mx-auto w-full max-w-[120rem] items-center font-helvetica overflow-hidden"
    >
      <div className="mt-10 xl:mt-0 flex w-full xl:w-1/2 items-center z-40 justify-start px-4 xl:px-8">
        <div className="w-full flex justify-center">
          <LeftVisual trackRef={sectionRef} />
        </div>
      </div>

      <div className="flex w-full xl:w-1/2 flex-col justify-center py-12 z-40 xl:py-0 px-4 xl:px-8 min-w-0">
        <div className="mx-auto flex w-full max-w-[41.25rem] flex-col gap-7 text-left">
          <div className="flex flex-col gap-2.5">
            <p className="text-sm font-medium uppercase tracking-[0.03em] text-[#7C5F42]">
              HOW BRIKSY WORKS
            </p>
            <h2 className="text-[2.25rem] sm:text-[2.75rem] lg:text-[3rem] font-normal leading-[1.08] tracking-[-0.03em] text-primary-brown text-balance">
              One journey.
              <br />
              Three simple ways to start.
            </h2>
          </div>

          <div className="flex flex-col gap-3.5">
            {JOURNEY_STEPS.map((step) => (
              <div
                key={step.key}
                onClick={() => handleSelectTabAndScroll(step.categoryId)}
                className="group flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4 rounded-[1.25rem] border border-[#EBEBEB]/60 bg-white p-4 sm:p-5 shadow-[0_0.25rem_1.25rem_rgba(52,37,17,0.03)] hover:border-[#E2CBB3] hover:shadow-sm transition-all duration-200 cursor-pointer"
              >
                <div className="flex items-center gap-3.5 shrink-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F4EAE3]">
                    <img src={step.icon} alt="" className="h-6 w-6 object-contain" />
                  </div>
                  <div className="w-[6rem] text-[1.125rem] sm:text-[1.25rem] font-medium tracking-tight text-primary-brown leading-none">
                    <p>{step.key}</p>
                  </div>
                </div>

                <div className="hidden sm:block h-11 w-[0.0625rem] bg-[#EBEBEB] shrink-0" />

                <div className="flex flex-1 flex-col gap-0.5 min-w-0">
                  <h3 className="text-[1rem] sm:text-[1.0625rem] font-medium text-primary-brown leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-[0.8125rem] sm:text-[0.84375rem] text-[#7C5F42] leading-snug">
                    {step.desc}
                  </p>
                </div>

                <span className="inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full border border-[#E2CBB3] bg-white px-4 py-2.5 text-[0.84375rem] font-medium text-primary-brown transition-colors group-hover:border-[#342511] group-hover:bg-[#342511] group-hover:text-white shrink-0">
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    className="h-[1rem] w-[1rem] shrink-0 text-[#7C5F42] transition-colors group-hover:text-white"
                  >
                    <path
                      d="M8.335 2.5C5.87917 2.52667 4.50917 2.68333 3.59833 3.59333C2.5 4.69167 2.5 6.46 2.5 9.9975C2.5 13.535 2.5 15.3025 3.59833 16.4017C4.69667 17.5008 6.46667 17.5 10.0025 17.5C13.5383 17.5 15.3075 17.5 16.4067 16.4008C17.3175 15.4908 17.4733 14.12 17.5 11.6633M11.6667 2.5H15C16.1783 2.5 16.7675 2.5 17.1333 2.86667C17.5 3.23167 17.5 3.82083 17.5 5V8.33333M16.6667 3.33333L9.16667 10.8333"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{step.action}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageAnimation;