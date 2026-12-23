import { useState } from "react";
import { MapPin, ArrowRight } from "lucide-react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Bookmark02Icon } from "@hugeicons/core-free-icons";
import type { CalendarEvent } from "../../../types/calendar";
import { SafeImage } from "../../custom/SafeImage";

type Props = {
  item: CalendarEvent;
  onFavouriteToggle?: (id: string) => void;
};

const EventGridCard = ({ item, onFavouriteToggle }: Props) => {
  const [fav, setFav] = useState(Boolean(item.isFavourite));

  const handleFav = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFav(!fav);
    onFavouriteToggle?.(item.id);
  };

  return (
    <div className="bg-white rounded-[20px] border border-sand overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="relative h-[207px] w-full overflow-hidden bg-beige-surface">
        <SafeImage
          src={item.image}
          alt={item.title}
          className="w-full h-full object-cover"
        />
        <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-ink text-xs font-medium px-3 py-1.5 rounded-full shadow-sm">
          {item.type}
        </span>
        <button
          type="button"
          onClick={handleFav}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-primary-brown hover:bg-white transition-colors"
          aria-label="Favourite"
        >
          <HugeiconsIcon
            icon={Bookmark02Icon}
            size={16}
            className={fav ? "fill-primary-brown text-primary-brown" : "text-primary-brown"}
          />
        </button>
      </div>

      <div className="p-4 space-y-2">
        <h3 className="text-base font-bold text-primary-brown leading-snug">
          {item.title}
        </h3>
        <p className="text-xs text-primary-brown font-normal">
          {item.time}
        </p>
        <div className="flex items-center gap-1.5 text-xs text-primary-light-brown">
          <MapPin size={13} className="shrink-0 text-muted-brown" />
          <span>{item.location}</span>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-sand mt-2">
          <div className="flex items-center gap-2 min-w-0">
            <SafeImage
              size="small"
              src={item.listedByAvatar}
              alt=""
              className="w-6 h-6 rounded-full object-cover shrink-0"
            />
            <span className="text-xs text-primary-brown truncate">
              Listed by <span className="font-medium">{item.listedBy}</span>
            </span>
          </div>
          <ArrowRight size={16} className="text-muted-brown shrink-0" />
        </div>
      </div>
    </div>
  );
};

export default EventGridCard;
