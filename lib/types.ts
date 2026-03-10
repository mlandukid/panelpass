export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  location: string;
  subscription_tier: "free" | "panel" | "unlimited" | "squad";
  total_comics_read: number;
  total_ratings: number;
  created_at: string;
}

export interface Publisher {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  type: "western" | "manga" | "indie" | "local";
  external_id: number | null;
}

export interface Comic {
  id: string;
  title: string;
  issue_number: string | null;
  series_name: string | null;
  description: string | null;
  cover_url: string | null;
  publisher_id: string | null;
  publishers?: Publisher | null;
  genres: string[] | null;
  avg_rating: number;
  total_ratings: number;
  trending_score: number;
  release_date: string | null;
  external_id: string | null;
  age_rating: string | null;
  page_count: number | null;
  created_at: string;
}

export interface Rating {
  id: string;
  user_id: string;
  comic_id: string;
  rating: number;
  review_text: string | null;
  review_contains_spoilers: boolean;
  likes_count: number;
  created_at: string;
  profiles?: Profile;
  comics?: Comic;
}

export interface ReadingListEntry {
  id: string;
  user_id: string;
  comic_id: string;
  status: "want_to_read" | "currently_reading" | "read" | "dropped";
  created_at: string;
  comics?: Comic;
}

export interface Follow {
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface List {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  is_public: boolean;
  created_at: string;
  list_items?: ListItem[];
  profiles?: Profile;
}

export interface ListItem {
  id: string;
  list_id: string;
  comic_id: string;
  position: number | null;
  note: string | null;
  comics?: Comic;
}

export type PublisherType = "marvel" | "dc" | "image" | "dark-horse" | "manga" | "local" | "indie" | "other";

export type ReadingStatus = "want_to_read" | "currently_reading" | "read" | "dropped";

export interface ComicVineIssue {
  id: number;
  name: string | null;
  issue_number: string;
  image: {
    original_url: string;
    medium_url: string;
    small_url: string;
    thumb_url: string;
    icon_url: string;
    super_url: string;
    screen_url: string;
    screen_large_url: string;
    tiny_url: string;
  };
  description: string | null;
  volume: {
    id: number;
    name: string;
    api_detail_url: string;
    site_detail_url: string;
    publisher?: { name: string; id: number };
  };
  cover_date: string | null;
  site_detail_url: string;
}

export interface ComicVineResponse {
  error: string;
  limit: number;
  offset: number;
  number_of_page_results: number;
  number_of_total_results: number;
  status_code: number;
  results: ComicVineIssue[];
}

export interface TrendingComic extends Comic {
  rank?: number;
  badge?: "HOT" | "NEW" | null;
}

export interface SearchResult {
  id: string;
  title: string;
  issue_number: string | null;
  cover_url: string | null;
  publisher_name?: string;
  avg_rating: number;
}

export interface AppUser {
  id: string;
  email: string | null;
  profile: Profile | null;
}

export interface PricingTier {
  id: string;
  name: string;
  price_zar: number;
  period: string;
  features: string[];
  featured?: boolean;
  color?: string;
}
