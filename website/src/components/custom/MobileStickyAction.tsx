import { Calendar, MessageSquare, Phone } from "lucide-react";

interface MobileStickyActionProps {
  price?: string;
  priceLabel?: string;
  callPhone?: string | null;
  actionLabel?: string;
  actionIcon?: "message" | "calendar";
  onEnquiry: () => void;
  onPhoneReveal?: () => void;
}

export default function MobileStickyAction({
  price,
  priceLabel,
  callPhone,
  actionLabel = "Send an enquiry",
  actionIcon = "message",
  onEnquiry,
  onPhoneReveal,
}: MobileStickyActionProps) {
  const Icon = actionIcon === "calendar" ? Calendar : MessageSquare;

  if (callPhone !== undefined) {
    return (
      <div className="lg:hidden w-full bg-white border-t border-[#EBE5D9] px-4 py-3 flex items-center gap-3">
        <button
          type="button"
          aria-label="Call"
          onClick={() => {
            if (callPhone) {
              onPhoneReveal?.();
              window.location.href = `tel:${callPhone}`;
            } else {
              onEnquiry();
            }
          }}
          className="h-11 w-11 shrink-0 rounded-full border border-[#EDE8E4] bg-white text-primary-brown flex items-center justify-center hover:bg-white-50 cursor-pointer"
        >
          <Phone size={18} />
        </button>
        <button
          type="button"
          onClick={onEnquiry}
          className="flex-1 h-11 rounded-full bg-primary-brown text-white px-6 text-[0.9375rem] font-medium hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Icon size={17} />
          <span>{actionLabel}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="lg:hidden w-full bg-white border-t border-[#EBE5D9] px-[5%] py-4 flex items-center justify-between">
      {price ? (
        <div className="flex flex-col">
          <span className="text-[1.25rem] font-medium text-primary-brown leading-tight">
            {price === 'Contact' || price === 'Auction' ? price : `From ${price}`}
          </span>
          {priceLabel && (
            <span className="text-[0.8125rem] text-primary-light-brown">
              {priceLabel}
            </span>
          )}
        </div>
      ) : <span />}
      <button
        type="button"
        onClick={onEnquiry}
        className="bg-primary-brown text-white px-6 py-2.5 rounded-full text-[0.9375rem] font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
      >
        {actionLabel}
      </button>
    </div>
  );
}
