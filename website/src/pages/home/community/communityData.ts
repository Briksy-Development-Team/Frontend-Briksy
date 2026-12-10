import gsap from "gsap";

import Tool from "../../../assets/comunity/tool.svg";
import Bag from "../../../assets/comunity/bag.svg";
import Comer from "../../../assets/comunity/comer.svg";
import Shieldtick from "../../../assets/comunity/shieldtick.svg";
import Home from "../../../assets/comunity/home.svg";

import Toolbg from "../../../assets/comunity/toolbg.svg";
import Bagbg from "../../../assets/comunity/bagbg.svg";
import Comerbg from "../../../assets/comunity/comerbg.svg";
import Shieldtickbg from "../../../assets/comunity/shieldtickbg.svg";
import Homebg from "../../../assets/comunity/homebg.svg";

export const FRAME_COUNT = 174;
export const SCROLL_PER_CARD = 600;

// Flat arc: a slice of a big circle (not a semicircle).
// Lower ARC_EDGE_ANGLE = taller arc, higher = flatter arc.
const ARC_RADIUS = 500;
const ARC_EDGE_ANGLE = 25;
const ARC_START = 180 - ARC_EDGE_ANGLE;
const ARC_SPAN = 180 - 2 * ARC_EDGE_ANGLE;

// Dash size, gap and the empty space around each icon (in degrees)
const DASH = 1;
const GAP = 1.5;
const ICON_GAP = 7;

const toPoint = (deg: number) => {
  const r = (deg * Math.PI) / 180;
  return {
    x: 500 + ARC_RADIUS * Math.cos(r),
    y: 60 + ARC_RADIUS - ARC_RADIUS * Math.sin(r),
  };
};

export const ARC_ICONS = [Tool, Bag, Home, Comer, Shieldtick];

const iconAngles = ARC_ICONS.map(
  (_, i) => ARC_START - (i * ARC_SPAN) / (ARC_ICONS.length - 1),
);

// `at` = 0 → 1 position along the arc, used as the time each one appears
export const ARC_POINTS = iconAngles.map((deg) => ({
  ...toPoint(deg),
  at: (ARC_START - deg) / ARC_SPAN,
}));

export const ARC_DASHES = Array.from(
  { length: Math.floor(ARC_SPAN / (DASH + GAP)) },
  (_, i) => ARC_START - i * (DASH + GAP),
)
  .filter(
    (deg) => !iconAngles.some((a) => Math.abs(a - (deg - DASH / 2)) < ICON_GAP),
  )
  .map((deg) => ({
    from: toPoint(deg),
    to: toPoint(deg - DASH),
    at: (ARC_START - deg) / ARC_SPAN,
  }));

/** Adds the arc reveal (dashes one by one, icons pop in) to a timeline, starting at `start`. */
export const addArcTweens = (
  tl: gsap.core.Timeline,
  dashes: (SVGLineElement | null)[],
  icons: (SVGGElement | null)[],
  start = 0,
) => {
  gsap.set(dashes, { opacity: 0 });
  gsap.set(icons, { scale: 0, opacity: 0, transformOrigin: "50% 50%" });

  dashes.forEach((dash, i) => {
    tl.to(
      dash,
      { opacity: 1, duration: 0.02, ease: "none" },
      start + ARC_DASHES[i].at,
    );
  });
  icons.forEach((icon, i) => {
    tl.to(
      icon,
      { scale: 1, opacity: 1, duration: 0.06, ease: "back.out(2)" },
      start + ARC_POINTS[i].at,
    );
  });

  return tl;
};

export const getFrame = (i: number) =>
  `/frames-webp/frame_${String(i).padStart(4, "0")}.webp`;

/** Preloads community WebP frames onto a DPR-aware 2D canvas and handles resize redraws. */
export function initCommunityCanvas(
  canvas: HTMLCanvasElement,
  getCurrentFrame: () => number,
  onAllLoaded?: () => void,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { draw: () => {}, cleanup: () => {} };
  }

  let destroyed = false;
  const images: HTMLImageElement[] = Array(FRAME_COUNT);

  const draw = (frame: number) => {
    if (destroyed || !canvas.width || !canvas.height) return;
    let img = images[frame];
    if (!img?.complete || !img.naturalWidth) {
      for (let i = frame - 1; i >= 0; i--) {
        if (images[i]?.complete && images[i].naturalWidth) {
          img = images[i];
          break;
        }
      }
    }
    if (!img?.complete || !img.naturalWidth) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  };

  const resize = () => {
    if (destroyed) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    draw(getCurrentFrame());
  };

  for (let i = 0; i < FRAME_COUNT; i++) {
    const img = new Image();
    img.onload = () => {
      if (destroyed) return;
      if (i === 0) resize();
      if (i === FRAME_COUNT - 1) onAllLoaded?.();
    };
    img.src = getFrame(i + 1);
    images[i] = img;
  }

  window.addEventListener("resize", resize);

  return {
    draw,
    cleanup: () => {
      destroyed = true;
      window.removeEventListener("resize", resize);
    },
  };
}

export type CardData = {
  position: string;
  icon: string;
  img: string;
  title: string;
  desc: string;
};

const CENTER = "lg:top-0 lg:bottom-0 lg:my-auto lg:h-fit";

const RIGHT = `md:right-[1rem] md:top-[9%] lg:right-[4rem] xl:right-[6.75rem] 2xl:right-[6rem] ${CENTER}`;
const LEFT = `md:left-[1rem] md:bottom-[2rem] lg:left-[4rem] xl:left-[6.75rem] 2xl:left-[6rem] ${CENTER}`;

export const CARDS: CardData[] = [
  {
    position: RIGHT,
    icon: Home,
    img: Homebg,
    title: "For Buyers & Sellers",
    desc: "Discover verified properties and professionals, compare your options, and make confident property decisions.",
  },
  {
    position: LEFT,
    icon: Bag,
    img: Bagbg,
    title: "For Builders",
    desc: "Discover experienced builders and their projects, compare your options, and find the right building partner.",
  },
  {
    position: RIGHT,
    icon: Tool,
    img: Toolbg,
    title: "For Trades & Professionals",
    desc: "Discover skilled trades and professionals, explore their services, and find the right experts for your needs.",
  },
  {
    position: LEFT,
    icon: Comer,
    img: Comerbg,
    title: "For Mortgage Brokers",
    desc: "Connect with property buyers and sellers, explore new opportunities, and build valuable client relationships.",
  },
  {
    position: RIGHT,
    icon: Shieldtick,
    img: Shieldtickbg,
    title: "The Briksy Ecosystem",
    desc: "Explore properties and professionals, connect with the right people, and manage every step of your property journey.",
  },
];
