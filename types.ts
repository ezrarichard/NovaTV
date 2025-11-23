
export interface Channel {
  id: string;
  name: string;
  logo: string;
  url: string;
  category: string;
  language: string[];
  country: string; // ISO 2 code
  tvgId?: string;
}

export interface CategoryPlaylist {
  id: string;
  name: string;
  url: string;
}

export type CategoryType = 'All' | 'Movies' | 'News' | 'Sports' | 'Music' | 'Kids' | 'Documentary' | 'Entertainment';

export interface PlayerState {
  isPlaying: boolean;
  currentChannel: Channel | null;
  isBuffering: boolean;
  error: boolean;
  volume: number;
  isMuted: boolean;
}

// Metadata Types from iptv-org API
export interface Country {
  code: string; // ISO 2, e.g., "US"
  name: string;
  flag: string; // Emoji or URL
  languages: string[];
}

export interface Language {
  code: string; // ISO 3, e.g., "eng"
  name: string;
}

export interface FilterState {
  category: CategoryType | 'Favorites' | 'Search' | 'About';
  searchQuery: string;
}