import { Children, isValidElement, useState, type ReactNode } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Mousewheel } from "swiper/modules";
import "swiper/css";

export interface SwiperScrollProps {
  children: ReactNode;
  slideClassName?: string;
  className?: string;
  spaceBetween?: number;
  fadeColor?: string;
}

export function SwiperScroll({
  children,
  slideClassName = "!w-[19.4375rem]",
  className = "",
  spaceBetween = 12,
  fadeColor,
}: SwiperScrollProps) {
  const [showFade, setShowFade] = useState(true);
  const updateFade = (s: { isEnd: boolean }) => setShowFade(!s.isEnd);

  return (
    <div className="relative">
      <Swiper
        modules={[Mousewheel]}
        spaceBetween={spaceBetween}
        slidesPerView="auto"
        watchOverflow={false}
        grabCursor
        onSwiper={updateFade}
        onSlideChange={updateFade}
        onSlidesLengthChange={updateFade}
        onUpdate={updateFade}
        onResize={updateFade}
        mousewheel={{
          forceToAxis: true,
          sensitivity: 1,
          releaseOnEdges: true,
        }}
        className={`[overscroll-behavior-x:contain] touch-pan-y ${className}`}
      >
        {Children.map(children, (child, index) =>
          child ? (
            <SwiperSlide
              key={isValidElement(child) && child.key != null ? child.key : index}
              className={slideClassName}
            >
              {child}
            </SwiperSlide>
          ) : null,
        )}
      </Swiper>

      {fadeColor && showFade && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-24"
          style={{ background: `linear-gradient(to right, transparent, ${fadeColor} 85%)` }}
        />
      )}
    </div>
  );
}

export { SwiperSlide };
export default SwiperScroll;
