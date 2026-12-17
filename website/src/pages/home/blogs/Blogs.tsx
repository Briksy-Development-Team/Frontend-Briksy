import { Link } from "react-router-dom";
import { SwiperScroll } from "../../../components/swiper";
import { SafeImage } from "../../../components/custom/SafeImage";
import Blog1 from "../../../assets/reviews/blog1.png";
import Blog2 from "../../../assets/reviews/blog2.png";
import Blog3 from "../../../assets/reviews/blog3.png";

type BlogCard = {
  image: string;
  imagePosition: "top" | "bottom";
  quote: string;
  name: string;
  company: string;
};

const blogCards: BlogCard[] = [
  {
    image: Blog1,
    imagePosition: "top",
    quote: "Exceptional service and deep local knowledge. Seamless process, highly recommend.",
    name: "Pankit Patel",
    company: "ELsolveIT",
  },
  {
    image: Blog2,
    imagePosition: "bottom",
    quote: "How to Choose a Mortgage Broker in 2026: 5 Questions to Ask",
    name: "Sarah Johnson",
    company: "TechSphere",
  },
  {
    image: Blog3,
    imagePosition: "top",
    quote: "Remarkable expertise and quick turnaround. Their insights were invaluable.",
    name: "Michael Chen",
    company: "InnovateNow",
  },
];

const Blogs = () => {
  return (
    <section className="w-full font-helvetica mx-auto max-w-[1920px]">
      {/* Mobile */}
      <div className="mx-auto flex w-full flex-col items-center gap-5 rounded-xl bg-primary-brown p-4 md:hidden">
        <span className="text-[0.6875rem] font-medium uppercase tracking-[1.5px] text-[#BF9F7D]">
          INSIGHTS
        </span>

        <h2 className="text-center text-[1.5rem] font-medium leading-8 tracking-[-0.144px] text-[#F8F4EE]">
          Latest Property Insights &amp; Resources
        </h2>

        <Link
          to="/blogs"
          className="rounded-xl bg-[#E2CBB3] px-5 py-3 text-[0.875rem] leading-5 tracking-[0.42px] text-primary-brown"
        >
          View All Articles
        </Link>

        <div className="flex w-full flex-col gap-[6px]">
          {blogCards.map((card) => (
            <Link
              key={card.name}
              to="/blogs"
              className="flex items-center gap-3 rounded-xl border border-[#EBEBEB] bg-white p-[6px]"
            >
              <SafeImage
                size="small"
                src={card.image}
                alt={card.name}
                className="h-[85px] w-[85px] shrink-0 rounded-md object-cover"
              />

              <div className="flex min-w-0 flex-1 flex-col gap-[6px] text-primary-brown">
                <p className="line-clamp-2 text-[0.875rem] font-medium leading-5">
                  “ {card.quote} ”
                </p>
                <div className="text-[0.75rem] leading-[1.5]">
                  <p>{card.name}</p>
                  <p>from {card.company}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Tablet and up */}
      <div className="hidden md:block w-[95%] mx-auto bg-primary-brown rounded-4xl py-10 px-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 lg:gap-[18px]">
          {/* Left Header Block (Figma node 4604:915) */}
          <div className="flex flex-col justify-between py-2 lg:py-6 lg:pl-4 w-full lg:w-[310px] shrink-0 gap-6">
            <div className="flex flex-col gap-3 lg:gap-4">
              <span className="text-[11px] font-medium tracking-[0.14em] text-primary-bleach uppercase">
                INSIGHTS
              </span>
              <h2 className="text-[1.875rem] sm:text-[2.25rem] font-normal leading-[1.25] text-white tracking-tight">
                Latest Property Insights &amp; Resources
              </h2>
            </div>

            <Link
              to="/blogs"
              className="inline-flex group items-center justify-center h-[44px] px-5 rounded-lg bg-primary-bleach text-primary-brown text-[14px] font-normal hover:opacity-90 transition-opacity w-fit"
            >
              <p>View All Articles</p>
            </Link>
          </div>

          {/* Cards Row (Figma nodes 4604:919, 4604:926, 4604:933) */}
          <div className="min-w-0 flex">
            <SwiperScroll slideClassName="!w-auto" spaceBetween={18} className="pb-4 pt-1">
              {blogCards.map((card) => {
                const imageElement = (
                  <SafeImage
                    src={card.image}
                    alt={card.name}
                    className={`h-[232px] w-full object-cover ${card.imagePosition === "top"
                      ? "rounded-t-[12px]"
                      : "rounded-b-[12px]"
                      }`}
                  />
                );

                const contentElement = (
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <p className="text-[18px] font-medium leading-[1.25] text-primary-brown">
                      “ {card.quote} ”
                    </p>

                    <div className="mt-4">
                      <h4 className="text-[16px] text-[#98928E] font-normal leading-relaxed">
                        {card.name}
                      </h4>
                      <p className="text-[16px] text-[#98928E] font-normal leading-relaxed">
                        from {card.company}
                      </p>
                    </div>
                  </div>
                );

                return (
                  <Link
                    key={card.name}
                    to="/blogs"
                    className="flex h-[464px] w-[320px] min-w-[320px] shrink-0 flex-col justify-between overflow-hidden rounded-[12px] bg-white transition-all hover:shadow-md cursor-pointer"
                  >
                    {card.imagePosition === "top" ? (
                      <>
                        {imageElement}
                        {contentElement}
                      </>
                    ) : (
                      <>
                        {contentElement}
                        {imageElement}
                      </>
                    )}
                  </Link>
                );
              })}
            </SwiperScroll>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Blogs;