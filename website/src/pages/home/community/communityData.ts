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

import Hammer from "../../../assets/comunity/arc/hammer.svg";
import Doc from "../../../assets/comunity/arc/doc.svg";
import Homes from "../../../assets/comunity/arc/homes.svg";
import Mulrip from "../../../assets/comunity/arc/multipeople.svg";
import People from "../../../assets/comunity/arc/people.svg";

export const FRAME_COUNT = 174;
export const SCROLL_PER_CARD = 600;
export const ARC_SCROLL = 800;


export const ARC_VIEWBOX = "0 0 724 502";
const CX = 411;
const CY = 285;
const RX = 389;
const RY = 252;
const ARC_FROM = 228;
const ARC_TO = 44;

// Icon angles in order: bottom-left → left → top-left → top → top-right
const ICON_ANGLES = [226, 167.3, 119.7, 84.9, 44.5];

// Dash size/gap matching Figma (6px dash, 6px gap) and empty gap around each icon
const DASH_LEN = 6;
const DASH_STEP = 12;
export const ICON_GAP = 46;

const toPoint = (deg: number) => {
  const r = (deg * Math.PI) / 180;
  return { x: CX + RX * Math.cos(r), y: CY - RY * Math.sin(r) };
};

const round2 = (n: number) => Math.round(n * 100) / 100;

const SAMPLE_COUNT = 2000;
const ARC_SAMPLES = (() => {
  const list: { x: number; y: number; s: number }[] = [];
  let s = 0;
  let prev = toPoint(ARC_FROM);
  list.push({ ...prev, s: 0 });
  for (let i = 1; i <= SAMPLE_COUNT; i++) {
    const p = toPoint(ARC_FROM + ((ARC_TO - ARC_FROM) * i) / SAMPLE_COUNT);
    s += Math.hypot(p.x - prev.x, p.y - prev.y);
    list.push({ ...p, s });
    prev = p;
  }
  return list;
})();

const TOTAL = ARC_SAMPLES[ARC_SAMPLES.length - 1].s;

const pointAtLength = (targetS: number) => {
  let lo = 0;
  let hi = ARC_SAMPLES.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (ARC_SAMPLES[mid].s <= targetS) lo = mid;
    else hi = mid;
  }
  const a = ARC_SAMPLES[lo];
  const b = ARC_SAMPLES[hi];
  const t = b.s > a.s ? (targetS - a.s) / (b.s - a.s) : 0;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
};

export const ARC_ICONS = [People, Hammer, Homes, Doc, Mulrip];

// `at` = 0 → 1 position along the arc, used as the time each icon appears
export const ARC_POINTS = ICON_ANGLES.map((deg) => {
  const idx = Math.round(((deg - ARC_FROM) / (ARC_TO - ARC_FROM)) * SAMPLE_COUNT);
  const sample = ARC_SAMPLES[Math.max(0, Math.min(SAMPLE_COUNT, idx))];
  return { x: sample.x, y: sample.y, at: sample.s / TOTAL };
});

export type ArcDash = { x1: number; y1: number; x2: number; y2: number; at: number };

export const ARC_DASHES: ArcDash[] = (() => {
  const dashes: ArcDash[] = [];
  for (let s = 0; s < TOTAL; s += DASH_STEP) {
    const endS = Math.min(s + DASH_LEN, TOTAL);
    if (endS - s < 2) break;
    const p1 = pointAtLength(s);
    const p2 = pointAtLength(endS);
    const midS = (s + endS) / 2;
    const mid = pointAtLength(midS);
    const nearIcon = ARC_POINTS.some((p) => Math.hypot(mid.x - p.x, mid.y - p.y) < ICON_GAP);
    if (!nearIcon) {
      dashes.push({
        x1: round2(p1.x),
        y1: round2(p1.y),
        x2: round2(p2.x),
        y2: round2(p2.y),
        at: midS / TOTAL,
      });
    }
  }
  return dashes;
})();

/** Adds the arc reveal (dashes draw along the curve, icons pop in) to a timeline, starting at `start`. */
export const addArcTweens = (
  tl: gsap.core.Timeline,
  dashes: (SVGLineElement | null)[],
  icons: (SVGGElement | null)[],
  start = 0,
) => {
  const dashEls = dashes.filter((d): d is SVGLineElement => Boolean(d));
  const iconEls = icons.filter((ic): ic is SVGGElement => Boolean(ic));

  gsap.set(dashEls, { opacity: 0, scale: 0.3, transformOrigin: "50% 50%" });
  gsap.set(iconEls, { scale: 0, opacity: 0, transformOrigin: "50% 50%" });

  dashes.forEach((dash, i) => {
    if (!dash || !ARC_DASHES[i]) return;
    tl.to(
      dash,
      { opacity: 1, scale: 1, duration: 0.08, ease: "power2.out" },
      start + ARC_DASHES[i].at * 0.84,
    );
  });

  icons.forEach((icon, i) => {
    if (!icon || !ARC_POINTS[i]) return;
    tl.to(
      icon,
      { scale: 1, opacity: 1, duration: 0.16, ease: "back.out(1.6)" },
      start + ARC_POINTS[i].at * 0.84,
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
    desc: "Search verified properties and professionals, shortlist your options, and compare them before deciding.",
  },
  {
    position: LEFT,
    icon: Bag,
    img: Bagbg,
    title: "For Builders",
    desc: "Discover builders, explore their projects and experience, and find the right fit for your next build.",
  },
  {
    position: RIGHT,
    icon: Tool,
    img: Toolbg,
    title: "For Trades & Professionals",
    desc: "Discover trades and property professionals, explore their services and find those servicing your area.",
  },
  {
    position: LEFT,
    icon: Comer,
    img: Comerbg,
    title: "For Mortgage Brokers",
    desc: "Connect with buyers and sellers at the exact point they're arranging finance for their property.",
  },
  {
    position: RIGHT,
    icon: Shieldtick,
    img: Shieldtickbg,
    title: "The Briksy Ecosystem",
    desc: "From finding property to finding the people who help you buy, build and move forward, Briksy brings the property journey together in one place.",
  },
];
