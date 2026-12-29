export type CopyCategory =
  | 'all'
  | 'marketing'
  | 'content'
  | 'sales'
  | 'website'
  | 'ecommerce'
  | 'creative';

export type ToneOption =
  | 'professional'
  | 'luxury'
  | 'persuasive'
  | 'conversational'
  | 'witty'
  | 'bold'
  | 'empathetic';

export interface CopyTemplate {
  id: string;
  title: string;
  category: CopyCategory;
  description: string;
  iconName: string;
  defaultPrompt: string;
  placeholder: string;
  exampleOutput?: string;
  suggestedAudience?: string;
}

export interface GeneratedCopy {
  id: string;
  title: string;
  category: CopyCategory;
  templateId?: string;
  originalPrompt: string;
  tone: ToneOption;
  content: string;
  headlineVariations?: string[];
  keyTakeaways?: string[];
  readabilityScore?: number; // e.g. 92
  estimatedReadingTime?: string;
  wordCount: number;
  characterCount: number;
  createdAt: string; // ISO date or formatted
  isFavorite: boolean;
  tags: string[];
}

export type TransformAction =
  | 'rewrite'
  | 'expand'
  | 'shorten'
  | 'improve_tone'
  | 'translate'
  | 'bulletize'
  | 'seo_optimize'
  | 'grammar_fix'
  | 'hook_polish';

export interface CampaignIdea {
  title: string;
  format: string;
  templateId: string;
  prompt: string;
}

export interface BrandVoice {
  id: string;
  name: string;
  description: string;
  targetAudience: string;
  keywordsToInclude: string[];
  avoidWords: string[];
  tonePreference: ToneOption;
  isDefault?: boolean;
}

export interface AnalyticsSummary {
  totalWords: number;
  totalCopies: number;
  averageWords: number;
  favoritesCount: number;
  timeSavedHours: number;
  topCategory: string;
  categoryDistribution: { category: string; count: number; percentage: number }[];
  toneDistribution: { tone: string; count: number; percentage: number }[];
  weeklyActivity: { day: string; words: number; copies: number }[];
}

export type AppTab =
  | 'studio'
  | 'generator'
  | 'history'
  | 'favorites'
  | 'analytics'
  | 'settings';

export type ThemeMode =
  | 'cyber-obsidian'
  | 'electric-sapphire'
  | 'neon-emerald'
  | 'sunset-amber'
  | 'cream-luxury'
  | 'midnight-velvet';

export interface ThemeOption {
  id: ThemeMode;
  name: string;
  description: string;
  badge: string;
  previewBg: string;
  previewAccent: string;
}
