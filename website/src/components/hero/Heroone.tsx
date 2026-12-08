import { useOutletContext } from "react-router-dom";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AiSearch02Icon,
  Globe02Icon,
  SecurityCheckIcon,
} from "@hugeicons/core-free-icons";
import HeroSearchBar from "../search/HeroSearchBar";
import { useReady } from "../utils/ReadyContext"; // adjust path if needed

import House from "../../assets/hero/houses.svg";
import HeroM from "../../assets/hero/HeroM.svg";

gsap.registerPlugin(useGSAP);

const HERO_HIGHLIGHTS = [
  { label: "AI-Powered Searched", icon: AiSearch02Icon },
  { label: "Search in Your Language", icon: Globe02Icon },
  { label: "Trusted & Verified Help", icon: SecurityCheckIcon },
] as const;

const Heroone = () => {
  const { mode, setMode } = useOutletContext<{
    mode: "collapsed" | "search" | "ai";
    setMode: (m: "collapsed" | "search" | "ai") => void;
  }>();
  const sectionRef = useRef<HTMLElement | null>(null);
  const houseRef = useRef<HTMLImageElement | null>(null);
  const avatarsRef = useRef<HTMLDivElement | null>(null);
  const { ready } = useReady();

  useGSAP(
    () => {
      if (!ready) return;

      gsap.fromTo(
        houseRef.current,
        { yPercent: 100, scale: 1.05, opacity: 0, filter: "blur(6px)" },
        {
          yPercent: 0,
          scale: 1,
          opacity: 1,
          filter: "blur(0px)",
          duration: 1.6,
          ease: "power3.out",
        },
      );

      if (avatarsRef.current) {
        gsap.fromTo(
          avatarsRef.current.children,
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 1,
            ease: "back.out(1.7)",
            stagger: 0.5,
          },
        );
      }
    },
    { scope: sectionRef, dependencies: [ready] },
  );

  return (
    <>
      <section
        ref={sectionRef}
        className="relative h-screen  overflow-clip bg-[#E9E1D7] lg:px-0 font-helvetica"
      >
        <div className="relative z-20 mx-auto flex w-full max-w-[1920px] flex-col items-center top-[16%]">
          {/* <div className="mb-6 flex items-center gap-2">
            <div ref={avatarsRef} className="flex -space-x-3">
              {AVATARS.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt=""
                  className="  h-6 w-6 md:h-10 md:w-10 rounded-lg md:rounded-xl border-2 border-white object-cover"
                />
              ))}
            </div>
            <span className="lg:text-[0.875rem] text-[0.75rem]   ">
              Trusted by 108+ clients across industries
            </span>
          </div> */}

          <h1
            className="max-w-8xl text-center mt-5 lg:mt-0
                 text-[2.5rem] sm:text-[4rem] lg:text-[3.5rem] xl:text-[4rem] 2xl:text-[5rem] tracking-tight  font-semibold leading-[1] text-primary-brown"
          >
            Your Property
            <br />
            Journey Starts Here.
          </h1>

          <p className="mt-3 max-w-2xl text-center text-[0.875rem] lg:text-[1rem]  xl:text-[1.3rem]  text-black">
            Buy, sell or build — and connect with the right{" "}
            <br className="block md:hidden" /> property professionals across
            Australia.
          </p>
        </div>

        <div className="absolute  inset-x-0 bottom-0 z-10 pointer-events-none overflow-visible">
          <img
            ref={houseRef}
            src={House}
            alt=""
            className="hidden sm:block w-full min-[1442px]:object-cover min-[1442px]:object-center"
          />
          <img src={HeroM} alt="" className="block sm:hidden w-full" />

          <div
            className="
            absolute hidden md:flex
            left-[-10%]
            right-[-10%]
            bottom-[-50px]
            h-[120px]
            bg-white
            blur-[25px]
        "
          />
        </div>
        <div className="absolute left-1/2 bottom-1/3 sm:bottom-36 lg:bottom-25  z-30 w-full max-w-5xl min-[1442px]:max-w-[1013px] -translate-x-1/2 px-6">
          <HeroSearchBar mode={mode} setMode={setMode} />

          <div className="mt-3 md:mt-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {HERO_HIGHLIGHTS.map(({ label, icon }) => (
              <div
                key={label}
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] md:text-[14px] text-black shadow-sm"
              >
                <HugeiconsIcon
                  icon={icon}
                  size={18}
                  strokeWidth={1.6}
                  className="text-black shrink-0"
                />
                <span className="whitespace-nowrap">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default Heroone;
