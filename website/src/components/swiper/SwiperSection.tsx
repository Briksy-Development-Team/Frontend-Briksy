import { Fragment, useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { SwiperScroll } from "./SwiperScroll";

export interface SubCategory {
  id?: string | number;
  label: string;
  slug: string;
}

export interface SwiperSectionProps<T = unknown> {
  title: string;
  subtitle?: string;
  showViewAll?: boolean;
  viewAllHref?: string;
  onViewAll?: () => void;
  viewAllText?: string;
  count?: number;
  categories?: SubCategory[];
  items?: T[];
  fetchItems?: (activeCategory?: SubCategory) => Promise<T[]>;
  renderItem: (item: T, index: number) => ReactNode;
  variant?: "home" | "detail" | "search";
  className?: string;
  slideClassName?: string;
  spaceBetween?: number;
  fadeColor?: string;
}

const VARIANTS = {
  home: {
    container: "w-full max-w-[1920px] mx-auto px-4 md:px-8",
    header: "mb-10",
    title: "text-[30px] font-medium lg:text-[1.25rem] text-primary-brown",
    scrollClass: "",
    fadeColor: "#ffffff" as string | undefined,
  },
  detail: {
    container: "w-full max-w-[1920px] mx-auto",
    header: "mb-6",
    title: "text-[24px] md:text-[1.25rem] font-medium leading-[36px] tracking-[-0.03em] text-primary-brown",
    scrollClass: "!ml-0",
    fadeColor: "#F8F4EE" as string | undefined,
  },
  search: {
    container: "w-full max-w-[1920px] mx-auto",
    header: "mb-3",
    title: "text-[1.2rem] md:text-[1.25rem] font-medium tracking-tight text-primary-brown",
    scrollClass: "!ml-0",
    fadeColor: undefined as string | undefined,
  },
} as const;

export function SwiperSection<T = unknown>({
  title,
  subtitle,
  showViewAll = true,
  viewAllHref,
  onViewAll,
  viewAllText = "View All",
  count,
  categories,
  items: propItems,
  fetchItems,
  renderItem,
  variant = "home",
  className = "",
  slideClassName,
  spaceBetween = 12,
  fadeColor,
}: SwiperSectionProps<T>) {
  const navigate = useNavigate();
  const [activeIdx, setActiveIdx] = useState(0);
  const [fetchedItems, setFetchedItems] = useState<T[]>([]);

  useEffect(() => {
    if (!fetchItems || (categories && categories.length === 0)) return;
    let active = true;
    const activeCategory = categories && categories.length > 0 ? categories[activeIdx] : undefined;

    fetchItems(activeCategory)
      .then((data) => {
        if (active) setFetchedItems(data || []);
      })
      .catch((err) => {
        console.error(`Failed to fetch items for "${title}":`, err);
      });

    return () => {
      active = false;
    };
  }, [fetchItems, activeIdx, categories, title]);

  const styles = VARIANTS[variant];
  const displayItems = propItems ?? fetchedItems;
  const hasViewAll = showViewAll && Boolean(viewAllHref || onViewAll);
  const resolvedViewAllText = count !== undefined && variant === "search" ? `View more (${count})` : viewAllText;
  const arrowRoll = "block transition-transform duration-300 ease-out group-hover:-translate-y-full";
  const handleViewAll = () => (onViewAll ? onViewAll() : viewAllHref && navigate(viewAllHref));

  return (
    <section className={`font-helvetica ${className}`}>
      <div className={styles.container}>
        <div className={`relative ${styles.header} flex flex-col text-primary-brown items-start justify-end lg:justify-center`}>
          <div className="flex w-full items-center justify-between">
            <h2 className={styles.title}>{title}</h2>

            {hasViewAll && (
              <button
                type="button"
                onClick={handleViewAll}
                className="group cursor-pointer hidden md:flex items-center gap-1.5 text-[14px] md:text-[16px] font-medium text-[#8B6F54] hover:text-[#562F00] transition-colors"
              >
                <p>{resolvedViewAllText}</p>
                <span className="relative block overflow-hidden">
                  <ArrowUpRight size={18} className={arrowRoll} />
                  <ArrowUpRight size={18} className={`${arrowRoll} absolute left-0 top-full`} />
                </span>
              </button>
            )}
          </div>

          {subtitle && (
            <p className="mt-1 text-[0.875rem] lg:text-[1rem] text-primary-light-brown">
              {subtitle}
            </p>
          )}
        </div>

        {categories && categories.length > 0 && (
          <div className="hidden md:flex flex-wrap gap-4 pb-6 text-[1rem] justify-start">
            {categories.map((tab, i) => (
              <button
                type="button"
                key={tab.slug || tab.id || i}
                onClick={() => setActiveIdx(i)}
                className={`min-w-[140px] rounded-xl border border-[#DBDAD3] hover:border-primary py-2 px-4 transition cursor-pointer ${
                  activeIdx === i ? "bg-primary-brown text-white" : "bg-white text-primary-brown"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        <div key={activeIdx} className="animate-fade-in">
          <SwiperScroll
            slideClassName={slideClassName}
            spaceBetween={spaceBetween}
            className={styles.scrollClass}
            fadeColor={fadeColor ?? styles.fadeColor}
          >
            {displayItems.map((item, index) => (
              <Fragment key={(item as { id?: string | number })?.id ?? index}>
                {renderItem(item, index)}
              </Fragment>
            ))}
          </SwiperScroll>
        </div>

        {hasViewAll && variant === "home" && (
          <div className="mt-[1.125rem] flex justify-center md:hidden">
            <button
              type="button"
              onClick={handleViewAll}
              className="inline-flex h-[2.5rem] cursor-pointer items-center justify-center rounded-full border border-[#E8E2DC] bg-white px-[1.5rem] text-[0.875rem] font-medium text-primary-brown shadow-[0_0.0625rem_0.25rem_rgba(52,37,17,0.04)]"
            >
              View all
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default SwiperSection;
