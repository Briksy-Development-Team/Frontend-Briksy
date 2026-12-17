export default function SwiperCardSkeleton({
  variant = "property",
}: {
  variant?: "property" | "profile";
}) {
  if (variant === "profile") {
    return (
      <div className="mx-auto flex h-[21rem] w-[15rem] flex-col overflow-hidden rounded-[28px] border border-[#EDE8E4] bg-white pb-2 animate-pulse motion-reduce:animate-none md:h-[22rem] md:w-[17.5rem] lg:h-[23rem] lg:w-[19.6667rem]">
        <div className="h-[43%] shrink-0 bg-[#EAE4DC] md:h-[45%]" />
        <div className="-mt-7 flex shrink-0 items-end justify-between px-3.5 md:px-4 lg:-mt-8 lg:px-5">
          <div className="h-[54px] w-[54px] rounded-full border-2 border-white bg-[#EAE4DC] md:h-[62px] md:w-[62px] lg:h-[70px] lg:w-[70px]" />
          <div className="mb-1 h-4 w-16 rounded bg-[#EDE8E4]" />
        </div>
        <div className="flex flex-1 flex-col px-3.5 pt-2.5 md:px-4 lg:px-5">
          <div className="h-4 w-3/4 rounded bg-[#EAE4DC]" />
          <div className="mt-2 h-3 w-1/2 rounded bg-[#EDE8E4]" />
          <div className="mt-2 h-3 w-2/3 rounded bg-[#EDE8E4]" />
          <div className="mt-auto flex items-center justify-between pt-2">
            <div className="flex gap-1.5">
              <div className="h-6 w-16 rounded-[14px] bg-[#EDE8E4]" />
              <div className="h-6 w-16 rounded-[14px] bg-[#EDE8E4]" />
            </div>
            <div className="h-4 w-4 rounded bg-[#EDE8E4]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-[21rem] w-[15rem] flex-col overflow-hidden rounded-[28px] border border-[#EDE8E4] bg-white animate-pulse motion-reduce:animate-none md:h-[22rem] md:w-[17.5rem] lg:h-[23rem] lg:w-[19.6667rem]">
      <div className="relative h-[43%] shrink-0 bg-[#EAE4DC] md:h-[44%] lg:h-[50%]">
        <div className="absolute left-3 top-3 h-6 w-16 rounded-full bg-white/70" />
        <div className="absolute right-3 top-3 h-7 w-7 rounded-full bg-white/70" />
      </div>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-3 md:px-3.5 md:pb-3.5 md:pt-3.5 lg:px-5 lg:pb-4 lg:pt-4">
        <div className="h-5 w-1/2 rounded bg-[#EAE4DC]" />
        <div className="mt-2 h-3 w-1/4 rounded bg-[#EDE8E4]" />
        <div className="mt-3 h-3.5 w-3/4 rounded bg-[#EDE8E4]" />
        <div className="mt-3 flex gap-2">
          <div className="h-3.5 w-8 rounded bg-[#EDE8E4]" />
          <div className="h-3.5 w-8 rounded bg-[#EDE8E4]" />
          <div className="h-3.5 w-8 rounded bg-[#EDE8E4]" />
        </div>
        <div className="mt-auto border-t border-[#EDE8E1] pt-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-full bg-[#EAE4DC] md:h-7 md:w-7" />
            <div className="h-3 w-28 rounded bg-[#EDE8E4]" />
          </div>
          <div className="h-4 w-4 rounded bg-[#EDE8E4]" />
        </div>
      </div>
    </div>
  );
}
