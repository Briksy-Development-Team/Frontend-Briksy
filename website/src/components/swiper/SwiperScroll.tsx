import { Children, isValidElement, useState, type ReactNode } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Mousewheel, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

export interface SwiperScrollProps {
  children: ReactNode;
  slideClassName?: string;
  className?: string;
  spaceBetween?: number;
  fadeColor?: string;
  pagination?: boolean;
}

export function SwiperScroll({
  children,
  slideClassName = "!w-auto",
  className = "",
  spaceBetween = 12,
  fadeColor,
  pagination = true,
}: SwiperScrollProps) {
  const [showFade, setShowFade] = useState(true);
  const updateFade = (s: { isEnd: boolean }) => setShowFade(!s.isEnd);

  return (
    <div className="relative">
      <Swiper
        modules={[Mousewheel, Pagination]}
        spaceBetween={spaceBetween}
        slidesPerView="auto"
        watchOverflow={true}
        grabCursor
        pagination={
          pagination
            ? {
              clickable: true,
            }
            : false
        }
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
        className={`[overscroll-behavior-x:contain] touch-pan-y ${pagination
            ? "!pb-9 [&_.swiper-pagination]:!bottom-0 [&_.swiper-pagination-bullet]:bg-[#8B6F54]/40 [&_.swiper-pagination-bullet-active]:!bg-[#562F00]"
            : ""
          } ${className}`}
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
          className={`pointer-events-none absolute top-0 right-0 z-10 w-14 sm:w-20 ${pagination ? "bottom-9" : "bottom-0"
            }`}
          style={{ background: `linear-gradient(to right, transparent, ${fadeColor} 100%)` }}
        />
      )}
    </div>
  );
}

export { SwiperSlide };
export default SwiperScroll;