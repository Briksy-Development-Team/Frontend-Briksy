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

export const getFrame = (i: number) =>
  `/frames-webp/frame_${String(i).padStart(4, "0")}.webp`;

/** Preloads community WebP frames onto a DPR-aware 2D canvas and handles resize redraws. */
export function initCommunityCanvas(
  canvas: HTMLCanvasElement,
  getCurrentFrame: () => number,
  onAllLoaded?: () => void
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
