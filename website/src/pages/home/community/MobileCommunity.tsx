import { useRef } from "react";
import { useOutletContext } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import { CARDS, FRAME_COUNT, SCROLL_PER_CARD, initCommunityCanvas } from "./communityData";

gsap.registerPlugin(ScrollTrigger);

const MobileCommunity = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const currentFrameRef = useRef(0);
  const outletContext = useOutletContext<{ isApp?: boolean } | null>();
  const isApp = Boolean(outletContext?.isApp);

  useGSAP(
    () => {
      if (!sectionRef.current || !canvasRef.current || !stageRef.current) return;

      const { draw, cleanup } = initCommunityCanvas(
        canvasRef.current,
        () => currentFrameRef.current,
        () => ScrollTrigger.refresh()
      );

      const stackedCards = cardRefs.current
        .slice(1)
        .filter((card): card is HTMLDivElement => Boolean(card));
      const getStartY = () => (stageRef.current?.clientHeight ?? 480) + 24;

      const totalScroll = SCROLL_PER_CARD * Math.max(stackedCards.length, 1);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: `+=${totalScroll}`,
          pin: true,
          scrub: 0.3,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const frame = Math.round(self.progress * (FRAME_COUNT - 1));
            if (frame !== currentFrameRef.current) {
              currentFrameRef.current = frame;
              draw(frame);
            }
          },
        },
      });

      stackedCards.forEach((card, idx) => {
        tl.fromTo(
          card,
          { y: getStartY },
          { y: 0, ease: "none", duration: 1, immediateRender: true },
          idx
        );
      });

      return () => {
        cleanup();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className={`flex h-[100vh] w-full flex-col overflow-hidden bg-[#F4EEE8] font-helvetica ${
        isApp ? "pt-[1rem] pb-[4rem]" : "pt-[5rem]"
      }`}
    >
      <div className="flex h-1/2 w-full flex-col items-center px-[1.25rem] pt-[0.75rem] pb-[0.25rem]">
        <p className="text-center text-[0.75rem] font-medium uppercase tracking-[0.06em] text-primary-light-brown">
          FOR THE INDUSTRY
        </p>
        <h2 className="mt-[0.375rem] max-w-[20.5rem] text-center text-[1.375rem] font-medium leading-[1.18] tracking-[-0.025em] text-primary-brown sm:text-[1.5rem]">
          One platform for every trade, agent and broker
        </h2>

        <div className="mt-[0.5rem] flex min-h-0 w-full flex-1 items-center justify-center mix-blend-darken [container-type:size]">
          <canvas
            ref={canvasRef}
            className="h-[min(100cqh,56.25cqw)] w-[min(100cqw,177.78cqh)] brightness-[1.03]"
          />
        </div>
      </div>

      <div
        ref={stageRef}
        className="relative h-1/2 w-full overflow-hidden px-[1.25rem] pt-[0.375rem]"
      >
        <div className="relative mx-auto h-full w-full max-w-[24rem]">
          {CARDS.map((card, index) => (
            <div
              key={card.title}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              style={{ zIndex: index + 1, top: `${index * 0.375}rem` }}
              className="absolute inset-x-0 flex min-h-[13.75rem] flex-col justify-between rounded-[1.25rem] border border-[#E8E2DC] bg-white p-[1rem] shadow-[0_0.375rem_1.25rem_rgba(52,37,17,0.06)] will-change-transform"
            >
              <div className="flex items-start justify-between gap-[1rem]">
                <img
                  src={card.icon}
                  alt=""
                  className="h-[2.5rem] w-[2.5rem] shrink-0 object-contain"
                />
                <img
                  src={card.img}
                  alt={card.title}
                  className="h-[4.75rem] w-[6.75rem] shrink-0 rounded-[0.5rem] object-cover"
                />
              </div>

              <div className="mt-[0.75rem] flex flex-col gap-[0.375rem]">
                <p className="text-[1rem] font-medium leading-[1.28] text-primary-brown">
                  {card.title}
                </p>
                <p className="text-[0.8125rem] leading-[1.35] tracking-[0.015em] text-primary-light-brown">
                  {card.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MobileCommunity;