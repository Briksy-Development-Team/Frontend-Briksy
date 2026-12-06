import { useState } from 'react';
import { Star } from 'lucide-react';
import ReviewsModal from './ReviewsModal';

export interface ReviewItem {
  id: string | number;
  author?: string;
  avatar?: string;
  context?: string;
  rating: number;
  text?: string;
}

export interface ReviewsData {
  overall: number;
  count: number;
  distribution?: Record<number, number>;
  list?: ReviewItem[];
}

export default function Reviews({ data, name }: { data: ReviewsData; name?: string }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const stars = [5, 4, 3, 2, 1];

  return (
    <div className="flex flex-col gap-5 sm:gap-8 w-full max-w-3xl">
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="text-[18px] sm:text-[1.5rem] font-medium text-primary-brown">
            <span className="lg:hidden">Reviews</span>
            <span className="hidden lg:inline">
              {name ? `${name}'s reviews` : 'Ratings and reviews'}
            </span>
          </h2>
          <p className="hidden lg:block text-[0.875rem] text-primary-light-brown">
            {name
              ? 'Reviews can only be left by customers who enquired through BRIKSY.'
              : 'Read the latest reviews for the team at Harkaway Homes.'}
          </p>
        </div>

        {(data.list?.length ?? 0) > 0 && (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="lg:hidden text-[13px] font-medium text-[#7C5F42] hover:opacity-80 cursor-pointer shrink-0"
          >
            See all {data.count} &gt;
          </button>
        )}
      </div>

      <div className="bg-white p-5 sm:p-8 rounded-2xl flex flex-row items-center gap-6 sm:gap-10 border border-[#EDE8E4] lg:border-gray-50 shadow-xs">
        <div className="flex flex-col items-center shrink-0">
          <div className="text-[2.25rem] sm:text-[3.5rem] font-bold text-primary-brown leading-none">{data.overall}</div>
          <div className="flex items-center gap-1 mt-2 sm:mt-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star key={star} size={14} className={star <= Math.round(data.overall) ? "fill-[#F97316] text-[#F97316]" : "fill-white-100 text-white-100"} />
            ))}
          </div>
          <div className="hidden lg:block text-[0.75rem] text-primary-light-brown mt-3">{data.count} reviews</div>
        </div>

        <div className="flex-1 flex flex-col gap-2 sm:gap-3 w-full">
          {stars.map((star) => (
            <div key={star} className="flex items-center gap-2.5 sm:gap-3">
              <div className="flex items-center gap-1 text-[0.75rem] text-primary-light-brown w-4 lg:w-6">
                {star}
              </div>
              <div className="flex-1 h-1.5 sm:h-2 bg-white-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-brown lg:bg-primary-light-brown rounded-full"
                  style={{ width: `${data.distribution?.[star] ?? 0}%` }}
                />
              </div>
              <div className="hidden lg:block text-[0.75rem] text-primary-light-brown w-8 text-right">
                {data.distribution?.[star] ?? 0}%
              </div>
            </div>
          ))}
        </div>
      </div>

      {(data.list?.length ?? 0) > 0 && (
        <div className="flex overflow-x-auto no-scrollbar gap-3 lg:flex-col lg:gap-8 lg:overflow-visible lg:mt-4">
          {(data.list ?? []).slice(0, 3).map((review) => (
            <div
              key={review.id}
              className="min-w-[270px] sm:min-w-[300px] lg:min-w-0 shrink-0 rounded-2xl bg-white border border-[#EDE8E4] p-4 flex flex-col gap-3 lg:flex-row lg:gap-4 lg:rounded-none lg:bg-transparent lg:border-0 lg:border-b lg:border-gray-50 lg:p-0 lg:pb-8 lg:last:border-0 lg:last:pb-0"
            >
              <div className="flex items-center gap-3 lg:hidden">
                <img src={review.avatar} alt={review.author} className="w-10 h-10 rounded-full object-cover shrink-0 bg-white-100" />
                <div className="min-w-0">
                  <div className="font-medium text-primary-brown text-[0.875rem] truncate">{review.author}</div>
                  <div className="text-[0.75rem] text-primary-light-brown truncate">{review.context}</div>
                </div>
              </div>
              <img src={review.avatar} alt={review.author} className="hidden lg:block w-12 h-12 rounded-full object-cover shrink-0 bg-white-100" />
              <div className="flex flex-col gap-2.5 lg:gap-4 min-w-0">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div className="hidden lg:block">
                    <div className="font-medium text-primary-brown text-[0.875rem]">{review.author}</div>
                    <div className="text-[0.75rem] text-primary-light-brown">{review.context}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={12} className={star <= review.rating ? "fill-[#F97316] text-[#F97316]" : "fill-white-100 text-white-100"} />
                    ))}
                  </div>
                </div>
                <p className="text-[13.5px] lg:text-[1rem] text-primary-brown leading-relaxed lg:italic line-clamp-4 lg:line-clamp-none">
                  "{review.text}"
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div>
        {(data.list?.length ?? 0) > 0 && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="hidden lg:inline-block bg-white border border-white-100 text-primary-brown py-2 px-5 rounded-lg font-medium text-[0.875rem] hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Show all {data.count} reviews
          </button>
        )}
        <p className="hidden lg:block text-[0.875rem] mt-3">Reviews can only be left by customers who enquired through BRIKSY. </p>
        {(data.list?.length ?? 0) > 0 && (
          <ReviewsModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            data={data}
            name={name}
          />
        )}
      </div>
    </div>
  );
}