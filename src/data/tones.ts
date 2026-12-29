import { ToneOption } from '../types';

export interface ToneDetail {
  id: ToneOption;
  label: string;
  description: string;
  badge: string;
  iconName: string;
}

export const TONE_DETAILS: ToneDetail[] = [
  {
    id: 'luxury',
    label: 'Luxury & Refined',
    description: 'Elegant, sophisticated, high-end vocabulary for premium brands.',
    badge: 'Creamy Luxury',
    iconName: 'Sparkles'
  },
  {
    id: 'professional',
    label: 'Professional',
    description: 'Polished, authoritative, clear and articulate executive tone.',
    badge: 'Executive',
    iconName: 'Briefcase'
  },
  {
    id: 'persuasive',
    label: 'Persuasive',
    description: 'Compelling, benefit-focused copy designed to trigger immediate action.',
    badge: 'High Conversion',
    iconName: 'Target'
  },
  {
    id: 'conversational',
    label: 'Conversational',
    description: 'Warm, approachable, friendly human-to-human tone.',
    badge: 'Warm & Human',
    iconName: 'MessageCircle'
  },
  {
    id: 'witty',
    label: 'Witty & Playful',
    description: 'Clever, memorable, spirited and engaging phrasing.',
    badge: 'Creative Spark',
    iconName: 'Smile'
  },
  {
    id: 'bold',
    label: 'Bold & Direct',
    description: 'Unapologetic, punchy, confident, zero fluff.',
    badge: 'High Impact',
    iconName: 'Zap'
  },
  {
    id: 'empathetic',
    label: 'Empathetic',
    description: 'Caring, compassionate, deep emotional understanding.',
    badge: 'Trust Building',
    iconName: 'Heart'
  }
];
