
import { Channel, CategoryType, Country, Language } from '../types';

// Helper to generate a unique ID if tvg-id is missing
const generateId = (name: string, url: string) => {
  try {
    return btoa(`${name}-${url}`).replace(/=/g, '').substring(0, 12);
  } catch (e) {
    // Handle unicode characters: encodeURIComponent converts to UTF-8 escape sequences which are ASCII
    return btoa(encodeURIComponent(`${name}-${url}`)).replace(/=/g, '').substring(0, 12);
  }
};

const DEFAULT_LOGO = 'https://picsum.photos/200/200?grayscale';

export const parseM3U = (content: string, categoryOverride?: string): Channel[] => {
  const lines = content.split('\n');
  const channels: Channel[] = [];
  let currentChannel: Partial<Channel> = {};

  lines.forEach((line) => {
    line = line.trim();
    if (!line) return;

    if (line.startsWith('#EXTINF:')) {
      // Parse attributes
      const tvgIdMatch = line.match(/tvg-id="([^"]*)"/);
      const tvgLogoMatch = line.match(/tvg-logo="([^"]*)"/);
      const groupTitleMatch = line.match(/group-title="([^"]*)"/);
      const tvgCountryMatch = line.match(/tvg-country="([^"]*)"/);
      const tvgLanguageMatch = line.match(/tvg-language="([^"]*)"/);
      
      // Extract name (part after the last comma)
      const nameParts = line.split(',');
      const name = nameParts[nameParts.length - 1].trim();

      // Clean up attributes
      const category = categoryOverride || (groupTitleMatch ? groupTitleMatch[1].split(';')[0] : 'Uncategorized');
      const country = tvgCountryMatch ? tvgCountryMatch[1].toUpperCase() : 'INT';
      // Handle comma separated languages
      const languages = tvgLanguageMatch ? tvgLanguageMatch[1].split(',').map(l => l.trim()) : [];

      currentChannel = {
        name: name || 'Unknown Channel',
        logo: tvgLogoMatch ? tvgLogoMatch[1] : '',
        category: category,
        tvgId: tvgIdMatch ? tvgIdMatch[1] : undefined,
        country: country,
        language: languages,
      };
    } else if (line.startsWith('http')) {
      if (currentChannel.name) {
        channels.push({
          id: currentChannel.tvgId || generateId(currentChannel.name, line),
          name: currentChannel.name,
          logo: currentChannel.logo || DEFAULT_LOGO,
          url: line,
          category: currentChannel.category || 'General',
          country: currentChannel.country || 'INT',
          language: currentChannel.language || [],
        });
        currentChannel = {}; // Reset
      }
    }
  });

  return channels;
};

// Fetch main playlist and specific categories
export const fetchCategory = async (category: CategoryType): Promise<Channel[]> => {
  const map: Record<string, string> = {
    'Movies': 'https://iptv-org.github.io/iptv/categories/movies.m3u',
    'News': 'https://iptv-org.github.io/iptv/categories/news.m3u',
    'Sports': 'https://iptv-org.github.io/iptv/categories/sports.m3u',
    'Music': 'https://iptv-org.github.io/iptv/categories/music.m3u',
    'Kids': 'https://iptv-org.github.io/iptv/categories/kids.m3u',
    'Documentary': 'https://iptv-org.github.io/iptv/categories/documentary.m3u',
    'Entertainment': 'https://iptv-org.github.io/iptv/categories/entertainment.m3u',
    'All': 'https://iptv-org.github.io/iptv/index.m3u' // Use main playlist for "All" to support filtering
  };

  const url = map[category];
  if (!url) return [];

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network response was not ok');
    const text = await response.text();
    return parseM3U(text, category === 'All' ? undefined : category);
  } catch (error) {
    console.error(`Error fetching category ${category}:`, error);
    return [];
  }
};

// Fallback data in case API fails or is blocked
const FALLBACK_COUNTRIES: Country[] = [
  { code: 'US', name: 'United States', flag: '🇺🇸', languages: ['eng'] },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', languages: ['eng'] },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', languages: ['eng', 'fra'] },
  { code: 'FR', name: 'France', flag: '🇫🇷', languages: ['fra'] },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', languages: ['deu'] },
  { code: 'IT', name: 'Italy', flag: '🇮🇹', languages: ['ita'] },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', languages: ['spa'] },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷', languages: ['por'] },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽', languages: ['spa'] },
  { code: 'IN', name: 'India', flag: '🇮🇳', languages: ['eng', 'hin'] },
  { code: 'CN', name: 'China', flag: '🇨🇳', languages: ['zho'] },
  { code: 'JP', name: 'Japan', flag: '🇯🇵', languages: ['jpn'] },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷', languages: ['kor'] },
  { code: 'RU', name: 'Russia', flag: '🇷🇺', languages: ['rus'] },
  { code: 'TR', name: 'Turkey', flag: '🇹🇷', languages: ['tur'] },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷', languages: ['spa'] },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', languages: ['eng'] },
];

const FALLBACK_LANGUAGES: Language[] = [
  { code: 'eng', name: 'English' },
  { code: 'spa', name: 'Spanish' },
  { code: 'fra', name: 'French' },
  { code: 'deu', name: 'German' },
  { code: 'ita', name: 'Italian' },
  { code: 'por', name: 'Portuguese' },
  { code: 'zho', name: 'Chinese' },
  { code: 'jpn', name: 'Japanese' },
  { code: 'kor', name: 'Korean' },
  { code: 'rus', name: 'Russian' },
  { code: 'ara', name: 'Arabic' },
  { code: 'hin', name: 'Hindi' },
  { code: 'tur', name: 'Turkish' },
];

// Metadata Fetching
export const fetchMetadata = async () => {
  let countriesData: Country[] = [];
  let languagesData: Language[] = [];

  // Fetch Countries
  try {
    const res = await fetch('https://iptv-org.github.io/api/countries.json');
    if (res.ok) {
      countriesData = await res.json();
    } else {
      throw new Error(`Status: ${res.status}`);
    }
  } catch (e) {
    console.warn("Error fetching countries metadata, using fallback:", e);
    countriesData = FALLBACK_COUNTRIES;
  }

  // Fetch Languages
  try {
    const res = await fetch('https://iptv-org.github.io/api/languages.json');
    if (res.ok) {
      languagesData = await res.json();
    } else {
      throw new Error(`Status: ${res.status}`);
    }
  } catch (e) {
    console.warn("Error fetching languages metadata, using fallback:", e);
    languagesData = FALLBACK_LANGUAGES;
  }

  return { countries: countriesData, languages: languagesData };
};

export const fetchInitialData = async (): Promise<Record<string, Channel[]>> => {
  const categories: CategoryType[] = ['Sports', 'News', 'Movies', 'Music', 'Kids'];
  const results: Record<string, Channel[]> = {};

  await Promise.all(categories.map(async (cat) => {
    const channels = await fetchCategory(cat);
    // Limit to 50 for performance in initial load
    results[cat] = channels.filter(c => c.logo && c.logo.startsWith('http')).slice(0, 50);
  }));

  return results;
};
