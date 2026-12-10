import api from "../clients.api";
import type { ShortItem } from "../../components/shorts/types";

type HomeReelPayload = {
  id: string;
  title: string;
  description?: string | null;
  video_url: string;
  image?: string | null;
  label?: string;
  uploader: {
    name: string;
    avatar?: string | null;
    is_verified?: boolean;
  };
};

export async function getHomeReels(limit = 12): Promise<ShortItem[]> {
  const response = await api.get<{ data: { items: HomeReelPayload[] } }>("/seeker/home/reels", {
    params: { limit },
  });

  return (response.data.data?.items ?? []).map((reel): ShortItem => ({
    id: reel.id,
    title: reel.title,
    description: reel.description ?? undefined,
    views: reel.label ?? "Briksy Exclusive",
    image: reel.image || reel.uploader.avatar || "",
    videoUrl: reel.video_url,
    uploader: {
      name: reel.uploader.name,
      avatar: reel.uploader.avatar || "",
      isVerified: reel.uploader.is_verified,
    },
    likesCount: "",
    commentsCount: 0,
    comments: [],
  }));
}
