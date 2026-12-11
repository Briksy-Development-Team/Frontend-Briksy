export interface Builder {
  id: string | number;
  name: string;
  tagLine?: string;
  location: string;
  avatar: string;
  bannerImage: string;
  rating: number;
  reviews: number;
  tags: string[];
  establishedYear: number;
  isFavourite: boolean;
  favoriteId?: string;
  profileType?: "builder" | "agent";
  isBriksyExclusive?: boolean;
  organizationName?: string;
  organizationAvatar?: string;
}
