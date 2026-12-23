import { Clock, MapPin, ChevronRight } from "lucide-react";
import type { CalendarEvent } from "../../../types/calendar";
import { SafeImage } from "../../custom/SafeImage";

type Props = {
  item: CalendarEvent;
  onClick?: () => void;
};

const EventListCard = ({ item, onClick }: Props) => {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl p-3 border border-sand flex items-center gap-3.5 shadow-sm hover:border-primary-brown transition-colors cursor-pointer"
    >
      <SafeImage
        size="small"
        src={item.image}
        alt=""
        className="w-[72px] h-[72px] rounded-xl object-cover shrink-0 bg-beige-surface"
      />
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <span className="self-start bg-cream text-primary-brown text-[10px] font-medium px-2 py-0.5 rounded-md">
          {item.type}
        </span>
        <h4 className="text-sm font-medium text-primary-brown truncate">
          {item.title}
        </h4>
        <div className="flex items-center gap-1 text-[11px] text-primary-light-brown">
          <Clock size={12} className="shrink-0 text-muted-brown" />
          <span>{item.time}</span>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-primary-light-brown truncate">
          <MapPin size={12} className="shrink-0 text-muted-brown" />
          <span className="truncate">{item.location}</span>
        </div>
      </div>
      <ChevronRight size={18} className="text-muted-brown shrink-0 ml-1" />
    </div>
  );
};

export default EventListCard;
