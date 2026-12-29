import { ThemeMode, ThemeOption } from '../types';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'cyber-obsidian',
    name: 'Cyber Obsidian',
    description: 'Cool velvet obsidian canvas with neon violet and electric cyan glow accents',
    badge: '⚡ Cool Cyber Glow',
    previewBg: 'bg-[#0B0F19]',
    previewAccent: 'bg-gradient-to-r from-violet-600 via-indigo-500 to-cyan-400',
  },
  {
    id: 'electric-sapphire',
    name: 'Electric Sapphire',
    description: 'Deep cobalt sapphire canvas with ice blue and electric cyan luminescence',
    badge: '🔷 Electric Ocean',
    previewBg: 'bg-[#060D1B]',
    previewAccent: 'bg-gradient-to-r from-blue-600 to-cyan-400',
  },
  {
    id: 'neon-emerald',
    name: 'Neon Emerald',
    description: 'Sleek dark slate backdrop with glowing emerald, mint and chrome highlights',
    badge: '🌿 Mint Slate',
    previewBg: 'bg-[#0F172A]',
    previewAccent: 'bg-gradient-to-r from-emerald-500 to-teal-300',
  },
  {
    id: 'sunset-amber',
    name: 'Sunset Copper',
    description: 'Rich dark espresso canvas with sunset terracotta, warm amber & copper gold',
    badge: '🌅 Copper Glow',
    previewBg: 'bg-[#180E0A]',
    previewAccent: 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500',
  },
  {
    id: 'cream-luxury',
    name: 'Cream Parchment',
    description: 'Classic warm ivory parchment canvas with artisanal espresso & brass accents',
    badge: '📜 Vintage Cream',
    previewBg: 'bg-[#F8F4EC]',
    previewAccent: 'bg-[#8B5E3C]',
  },
  {
    id: 'midnight-velvet',
    name: 'Midnight Velvet',
    description: 'Deep ink-blue canvas with crisp silver borders and glowing royal-blue accents',
    badge: '🌌 Midnight Blue',
    previewBg: 'bg-[#05080E]',
    previewAccent: 'bg-gradient-to-r from-blue-700 via-blue-500 to-indigo-400',
  },
];

const THEME_STORAGE_KEY = 'inkbot_theme_mode_v2';

export function getStoredTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw && THEME_OPTIONS.some((t) => t.id === raw)) {
      return raw as ThemeMode;
    }
  } catch (e) {
    console.error('Failed to read theme from storage', e);
  }
  return 'cyber-obsidian'; // Default to cool cyber obsidian theme
}

export function saveStoredTheme(theme: ThemeMode) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (e) {
    console.error('Failed to save theme to storage', e);
  }
}

export function applyThemeToElement(theme: ThemeMode) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  
  if (theme === 'cream-luxury') {
    root.classList.remove('dark');
  } else {
    root.classList.add('dark');
  }
}
