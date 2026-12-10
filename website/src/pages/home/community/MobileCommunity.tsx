
import { useRef } from "react";
import { useOutletContext } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import {
  CARDS,
  FRAME_COUNT,
  SCROLL_PER_CARD,
  addArcTweens,
  initCommunityCanvas,
} from "./communityData";

import CommunityArc from "./CommunityArc";

gsap.registerPlugin(ScrollTrigger);

const CARD_STACK_GAP = 25;

const MobileCommunity = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const arcDashRefs = useRef<(SVGLineElement | null)[]>([]);
  const arcIconRefs = useRef<(SVGGElement | null)[]>([]);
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

      const cardsCount = Math.max(stackedCards.length, 1);
      const getStartY = () => (stageRef.current?.clientHeight ?? 480) + 44;

      const totalScroll = SCROLL_PER_CARD * (cardsCount + 1);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: `+=${totalScroll}`,
          pin: true,
          scrub: 0.3,
          invalidateOnRefresh: true,

          onUpdate: (self) => {
            const cardsProgress = Math.min(
              1,
              (self.progress * tl.duration()) / cardsCount
            );

            const frame = Math.round(cardsProgress * (FRAME_COUNT - 1));

            if (frame !== currentFrameRef.current) {
              currentFrameRef.current = frame;
              draw(frame);
            }
          },
        },
      });

      // Animate cards with progressive vertical spacing.
      stackedCards.forEach((card, idx) => {
        tl.fromTo(
          card,
          { y: getStartY },
          {
            y: (idx + 1) * CARD_STACK_GAP,
            ease: "none",
            duration: 1,
            immediateRender: true,
          },
          idx
        );
      });

      // Reveal arc after the cards finish.
      addArcTweens(tl, arcDashRefs.current, arcIconRefs.current, cardsCount);

      return () => cleanup();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className={`flex min-h-[100vh] w-full flex-col overflow-hidden bg-[#F0EAE5] font-helvetica ${isApp ? "pt-[1rem] pb-[4rem]" : "pt-[5rem]"
        }`}
    >
      <div className="flex h-1/2 w-full flex-col items-center px-[1.25rem] pt-[0.75rem] pb-[0.25rem]">
        <p className="text-center text-[0.75rem] font-medium uppercase tracking-[0.06em] text-primary-light-brown">
          FOR THE INDUSTRY
        </p>

        <h2 className="mt-[0.375rem] max-w-[20.5rem] text-center text-[1.375rem] font-medium leading-[1.18] tracking-[-0.025em] text-primary-brown sm:text-[1.5rem]">
          One platform for every trade, agent and broker
        </h2>

        <div className="mt-[0.5rem] flex min-h-0 w-full flex-1 items-end justify-center [container-type:size]">
          <div className="relative h-[min(85cqh,56.25cqw)] w-[min(100cqw,151.1cqh)]">
            <canvas
              ref={canvasRef}
              className="h-full w-full mix-blend-darken brightness-[1.03]"
            />

            <CommunityArc
              dashRefs={arcDashRefs}
              iconRefs={arcIconRefs}
              className="absolute left-0 top-[-15%] w-full"
            />
          </div>
        </div>
      </div>

      <div
        ref={stageRef}
        className="relative h-1/2 w-full overflow-hidden px-[1.25rem] pt-[0.375rem]"
      >
        <div className="relative mx-auto h-full w-full">
          {CARDS.map((card, index) => (
            <div
              key={`${card.title}-${index}`}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              style={{
                willChange: "transform",
                fontFamily: "'Helvetica Neue', sans-serif",
              }}
              className={`absolute z-10 ${card.position} flex w-full items-center gap-4 overflow-hidden rounded-[1.25rem] bg-white p-2 md:w-[22rem] xl:w-[26.5625rem] `}
            >
              <img
                src={card.img}
                alt=""
                className="h-[10rem] w-[8rem] shrink-0 rounded-md object-cover md:h-[13rem] md:w-[8.5rem] xl:h-[15.0625rem] xl:w-[11.375rem]"
              />

              <div className="flex min-w-0 flex-1 flex-col gap-3 xl:gap-6">
                <img
                  src={card.icon}
                  alt=""
                  className="h-12 w-12 xl:h-[3.25rem] xl:w-[3.25rem]"
                />

                <div>
                  <p className="text-base font-bold leading-4 tracking-[-0.00625rem] text-primary-brown xl:text-[1.5rem]">
                    {card.title}
                  </p>

                  <p className="pt-1.5 text-xs font-medium leading-4 text-primary-light-brown xl:text-[0.75rem]">
                    {card.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MobileCommunity;
