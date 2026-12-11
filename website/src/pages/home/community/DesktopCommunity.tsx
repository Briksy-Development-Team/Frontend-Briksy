import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { CARDS, FRAME_COUNT, SCROLL_PER_CARD, addArcTweens, initCommunityCanvas } from "./communityData";
import CommunityArc from "./CommunityArc";

gsap.registerPlugin(ScrollTrigger);

// Extra scroll after the last card, used only for drawing the arc
const ARC_SCROLL = 800;

const DesktopCommunity = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const arcDashRefs = useRef<(SVGLineElement | null)[]>([]);
  const arcIconRefs = useRef<(SVGGElement | null)[]>([]);
  const currentFrameRef = useRef(0);
  const currentStepRef = useRef(0);

  useGSAP(() => {
    const canvas = canvasRef.current;
    const cards = cardRefs.current;

    if (!canvas || !sectionRef.current || cards.some((card) => !card)) return;

    const { draw, cleanup } = initCommunityCanvas(
      canvas,
      () => currentFrameRef.current,
      () => ScrollTrigger.refresh()
    );

    const getHiddenDistance = () => window.innerHeight + 100;

    gsap.set(cards, { y: getHiddenDistance() });

    const arcTl = addArcTweens(gsap.timeline({ paused: true }), arcDashRefs.current, arcIconRefs.current);

    // Each card's position depends only on the current step,
    // so skipped steps or interrupted tweens can never leave a card stuck.
    const animateCards = (step: number) => {
      if (step === currentStepRef.current) return;

      currentStepRef.current = step;

      const distance = getHiddenDistance();

      cards.forEach((card, i) => {
        const y = i + 1 === step ? 0 : i + 1 < step ? -distance : distance;

        gsap.to(card, {
          y,
          duration: 0.45,
          ease: "power3.out",
          overwrite: "auto",
        });
      });
    };

    const cardsScroll = SCROLL_PER_CARD * cards.length;
    const totalScroll = cardsScroll + ARC_SCROLL;
    const cardsEnd = cardsScroll / totalScroll; // progress where cards part ends and arc part starts

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top top",
      end: `+=${totalScroll}`,
      pin: true,

      scrub: 0.15,

      snap: {
        // Snap only between cards; arc part scrolls freely
        snapTo: (value) =>
          value > cardsEnd
            ? value
            : (Math.round((value / cardsEnd) * cards.length) / cards.length) * cardsEnd,
        delay: 0.2,
        duration: {
          min: 0.25,
          max: 0.45,
        },
        ease: "power2.out",
      },

      onUpdate: (self) => {
        const cardsProgress = Math.min(1, self.progress / cardsEnd);
        const frame = Math.round(cardsProgress * (FRAME_COUNT - 1));

        if (frame !== currentFrameRef.current) {
          currentFrameRef.current = frame;
          draw(frame);
        }

        const step = Math.min(
          cards.length,
          Math.round(cardsProgress * cards.length),
        );

        animateCards(step);

        arcTl.progress(gsap.utils.clamp(0, 1, (self.progress - cardsEnd) / (1 - cardsEnd)));
      },
    });

    return () => {
      cleanup();
      trigger.kill();
      arcTl.kill();
      gsap.killTweensOf(cards);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex h-screen w-full items-center max-w-[120rem] mx-auto justify-center overflow-hidden"
    >
      <div className="relative mx-auto h-full w-full">
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Canvas + arc share one box, so the arc stays on the same spot of the house on every screen */}
          <div className="relative aspect-[56.75/37.5625] w-[min(max(54.75rem,50vw),95vw,115vh)] shrink-0">
            <canvas ref={canvasRef} className="h-full w-full mix-blend-darken" />
            <CommunityArc
              dashRefs={arcDashRefs}
              iconRefs={arcIconRefs}
              className="absolute left-0 top-[-15%] w-full"
            />
          </div>
        </div>

        {CARDS.map((card, index) => (
          <div
            key={`${card.title}-${index}`}
            ref={(el) => {
              cardRefs.current[index] = el;
            }}
            style={{ willChange: "transform", fontFamily: "'Helvetica Neue', sans-serif" }}
            className={`absolute z-10 ${card.position} flex w-[18rem] items-center gap-3 overflow-hidden rounded-[1.25rem] bg-white p-3 md:w-[22rem] xl:w-[26.5625rem] xl:gap-6`}
          >
            <img
              src={card.img}
              alt=""
              className="h-[8rem] w-[6.5rem] shrink-0 rounded-md object-cover md:h-[13rem] md:w-[8.5rem] xl:h-[15.0625rem] xl:w-[11.375rem]"
            />

            <div className="flex min-w-0 flex-1 flex-col gap-3 xl:gap-6">
              <img
                src={card.icon}
                alt=""
                className="h-8 w-8 xl:h-[3.25rem] xl:w-[3.25rem]"
              />

              <div>
                <p className="text-base font-medium leading-7 tracking-[-0.00625rem] text-primary-brown xl:text-xl">
                  {card.title}
                </p>
                <p className="pt-1.5 text-xs font-medium leading-5 text-primary-light-brown xl:text-sm">
                  {card.desc}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default DesktopCommunity;