import { GeneratedCopy, BrandVoice, AnalyticsSummary } from '../types';

const STORAGE_KEYS = {
  HISTORY: 'inkbot_history_v1',
  FAVORITES: 'inkbot_favorites_v1',
  BRAND_VOICES: 'inkbot_brand_voices_v1',
  USER_STATS: 'inkbot_user_stats_v1',
};

export const DEFAULT_BRAND_VOICES: BrandVoice[] = [
  {
    id: 'bv-1',
    name: 'InkBot Signature',
    description: 'Sophisticated, articulate, warm luxury tone with rich storytelling and zero buzzwords.',
    targetAudience: 'Discerning buyers, executive leaders, brand connoisseurs',
    keywordsToInclude: ['crafted', 'artisan', 'mindful', 'timeless'],
    avoidWords: ['supercharge', 'game-changer', 'unleash', 'disrupt'],
    tonePreference: 'luxury',
    isDefault: true,
  },
  {
    id: 'bv-2',
    name: 'Modern Tech Leader',
    description: 'Confident, clear, outcome-focused phrasing with high clarity and authority.',
    targetAudience: 'Product founders, developers, investors',
    keywordsToInclude: ['seamless', 'scalable', 'intuitive', 'precision'],
    avoidWords: ['synergy', 'paradigm-shift'],
    tonePreference: 'professional',
  },
  {
    id: 'bv-3',
    name: 'Warm & Friendly Storyteller',
    description: 'Human-first, conversational, empathetic and approachable narrative style.',
    targetAudience: 'Community members, subscribers, lifestyle readers',
    keywordsToInclude: ['together', 'welcome', 'journey', 'mindful'],
    avoidWords: ['leverage', 'optimize'],
    tonePreference: 'conversational',
  },
];

export const INITIAL_SAMPLE_HISTORY: GeneratedCopy[] = [
  {
    id: 'sample-1',
    title: 'Artisanal Espresso Reserve Campaign',
    category: 'marketing',
    templateId: 'social-caption',
    originalPrompt: 'Luxury instagram post introducing our high-altitude single-origin Ethiopian espresso.',
    tone: 'luxury',
    content: `Elevate your morning ritual. ☕✨

Hand-harvested from high-altitude volcanic soils in Yirgacheffe, our Reserve Dark Roast carries delicate notes of roasted cacao, bergamot blossom, and warm cardamom. 

Every batch is slow-roasted in small brass drums to preserve the natural oils and velvety crema. Experience coffee as an art form—pure, origin-traceable, and deeply comforting.

Available now in strictly limited weekly releases. Discover the collection at the link in bio.`,
    headlineVariations: [
      'The Art of Morning Quietude: Ethiopian Reserve',
      'Where Volcanic Soil Meets Artisanal Roasting',
      'Elevate Your Daily Ritual with Single-Origin Perfection',
    ],
    keyTakeaways: [
      'Single-origin Ethiopian Yirgacheffe coffee beans',
      'Slow-roasted in small artisanal brass drums',
      'Exclusive limited weekly batch releases',
    ],
    readabilityScore: 92,
    wordCount: 88,
    characterCount: 520,
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    isFavorite: true,
    tags: ['Coffee', 'Luxury', 'Instagram', 'Product Launch'],
  },
  {
    id: 'sample-2',
    title: 'The Slow Living Manifesto - Blog Post',
    category: 'content',
    templateId: 'blog-post',
    originalPrompt: 'Article on intentional slowness and workspace curation for creative focus.',
    tone: 'luxury',
    content: `In an era defined by constant notifications and digital acceleration, intentional slowness is no longer a luxury—it is a cognitive necessity.

True craftsmanship demands space. When we curate our physical environment with natural wood, warm ambient light, and tactile tools, our cognitive focus expands. The noise of urgent urgency recedes, leaving behind the quiet confidence of deep work.

To cultivate a mindful creative studio:
1. Limit digital clutter before noon.
2. Honor tactile instruments—fountain pens, smooth parchment, heavyweight paper.
3. Treat each sentence not as content, but as sculpture.`,
    headlineVariations: [
      'The Quiet Studio: Why Slowness Fuels Creative Genius',
      'Architecting Focus: The Art of Intentional Workspace Curation',
      'Beyond the Rush: How Tactile Environments Restore Deep Work',
    ],
    keyTakeaways: [
      'Digital slowness restores cognitive endurance',
      'Tactile workspace elements enhance creative state',
      'Focusing on quality over volume transforms output',
    ],
    readabilityScore: 94,
    wordCount: 112,
    characterCount: 680,
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    isFavorite: false,
    tags: ['Mindfulness', 'Deep Work', 'Creative Studio'],
  },
];

export function getStoredHistory(): GeneratedCopy[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(INITIAL_SAMPLE_HISTORY));
      return INITIAL_SAMPLE_HISTORY;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_SAMPLE_HISTORY;
  }
}

export function saveHistory(history: GeneratedCopy[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  } catch (e) {
    console.error('Failed to save history to localStorage', e);
  }
}

export function getStoredBrandVoices(): BrandVoice[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BRAND_VOICES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.BRAND_VOICES, JSON.stringify(DEFAULT_BRAND_VOICES));
      return DEFAULT_BRAND_VOICES;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_BRAND_VOICES;
  }
}

export function saveBrandVoices(voices: BrandVoice[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.BRAND_VOICES, JSON.stringify(voices));
  } catch (e) {
    console.error('Failed to save brand voices to localStorage', e);
  }
}

export function exportStudioBackup(history: GeneratedCopy[], brandVoices: BrandVoice[]): string {
  return JSON.stringify(
    {
      app: 'InkBot Studio',
      version: 1,
      exportedAt: new Date().toISOString(),
      history,
      brandVoices,
    },
    null,
    2
  );
}

export function parseStudioBackup(raw: string): {
  history: GeneratedCopy[];
  brandVoices: BrandVoice[];
} | null {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const history = Array.isArray(parsed.history) ? parsed.history : null;
    const brandVoices = Array.isArray(parsed.brandVoices) ? parsed.brandVoices : null;
    if (!history && !brandVoices) return null;
    return {
      history: history ? history.filter((item: any) => item && typeof item.id === 'string' && typeof item.content === 'string') : [],
      brandVoices: brandVoices ? brandVoices.filter((bv: any) => bv && typeof bv.id === 'string' && typeof bv.name === 'string') : [],
    };
  } catch {
    return null;
  }
}

export function calculateAnalytics(history: GeneratedCopy[]): AnalyticsSummary {
  const totalCopies = history.length;
  const totalWords = history.reduce((sum, item) => sum + (item.wordCount || 0), 0);
  const averageWords = totalCopies > 0 ? Math.round(totalWords / totalCopies) : 0;
  const favoritesCount = history.filter((h) => h.isFavorite).length;
  const timeSavedHours = parseFloat((totalWords / 20 / 60).toFixed(1));

  // Category counts
  const catCounts: Record<string, number> = {};
  history.forEach((h) => {
    catCounts[h.category] = (catCounts[h.category] || 0) + 1;
  });
  let topCategory = '—';
  let maxCatCount = 0;
  const categoryDistribution = Object.entries(catCounts)
    .map(([cat, count]) => {
      const label = cat.charAt(0).toUpperCase() + cat.slice(1);
      if (count > maxCatCount) {
        maxCatCount = count;
        topCategory = label;
      }
      return {
        category: label,
        count,
        percentage: Math.round((count / (totalCopies || 1)) * 100),
      };
    })
    .sort((a, b) => b.count - a.count);

  // Tone distribution
  const toneCounts: Record<string, number> = {};
  history.forEach((h) => {
    toneCounts[h.tone] = (toneCounts[h.tone] || 0) + 1;
  });

  const toneDistribution = Object.entries(toneCounts)
    .map(([tone, count]) => ({
      tone: tone.charAt(0).toUpperCase() + tone.slice(1),
      count,
      percentage: Math.round((count / (totalCopies || 1)) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  // Real last-7-days activity from item timestamps
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weeklyActivity = Array.from({ length: 7 }, (_, i) => {
    const dayDate = new Date(today);
    dayDate.setDate(today.getDate() - (6 - i));
    const nextDate = new Date(dayDate);
    nextDate.setDate(dayDate.getDate() + 1);

    const dayItems = history.filter((item) => {
      const d = new Date(item.createdAt);
      return d >= dayDate && d < nextDate;
    });

    return {
      day: dayDate.toLocaleDateString(undefined, { weekday: 'short' }),
      words: dayItems.reduce((sum, item) => sum + (item.wordCount || 0), 0),
      copies: dayItems.length,
    };
  });

  return {
    totalWords,
    totalCopies,
    averageWords,
    favoritesCount,
    timeSavedHours,
    topCategory,
    categoryDistribution,
    toneDistribution,
    weeklyActivity,
  };
}
