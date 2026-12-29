import React, { useState } from 'react';
import { GeneratedCopy, AppTab, BrandVoice, CopyCategory, CampaignIdea } from '../types';
import { COPY_TEMPLATES } from '../data/templates';
import {
  Feather,
  Clock,
  BookOpen,
  ArrowRight,
  Copy,
  Bookmark,
  Check,
  Zap,
  Lightbulb,
  Loader2,
  PenLine,
} from 'lucide-react';

interface DashboardViewProps {
  history: GeneratedCopy[];
  onSelectTemplate: (templateId: string) => void;
  onOpenGeneratorWithPrompt: (prompt: string, templateId?: string) => void;
  onOpenCopyInGenerator: (copy: GeneratedCopy) => void;
  setActiveTab: (tab: AppTab) => void;
  onToggleFavorite: (id: string) => void;
  onShowToast: (title: string, description?: string, type?: 'success' | 'error' | 'info') => void;
  activeBrandVoice: BrandVoice;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  history,
  onSelectTemplate,
  onOpenGeneratorWithPrompt,
  onOpenCopyInGenerator,
  setActiveTab,
  onToggleFavorite,
  onShowToast,
  activeBrandVoice,
}) => {
  const [quickPrompt, setQuickPrompt] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [templateCategory, setTemplateCategory] = useState<CopyCategory>('all');

  // Campaign Idea Spark state
  const [ideaTopic, setIdeaTopic] = useState('');
  const [ideas, setIdeas] = useState<CampaignIdea[]>([]);
  const [isLoadingIdeas, setIsLoadingIdeas] = useState(false);

  const totalWords = history.reduce((sum, item) => sum + (item.wordCount || 0), 0);
  const timeSavedHours = (totalWords / 20 / 60).toFixed(1);
  const recentItems = history.slice(0, 3);

  const filteredTemplates =
    templateCategory === 'all'
      ? COPY_TEMPLATES
      : COPY_TEMPLATES.filter((t) => t.category === templateCategory);

  const templateCategories: { id: CopyCategory; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'marketing', label: 'Marketing' },
    { id: 'content', label: 'Content' },
    { id: 'sales', label: 'Sales' },
    { id: 'website', label: 'Website' },
    { id: 'ecommerce', label: 'E-Commerce' },
    { id: 'creative', label: 'Creative' },
  ];

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    onOpenGeneratorWithPrompt(quickPrompt.trim());
  };

  const handleGenerateIdeas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaTopic.trim()) {
      onShowToast('Enter a topic', 'Describe your product or campaign theme first.', 'info');
      return;
    }

    setIsLoadingIdeas(true);
    try {
      const res = await fetch('/api/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: ideaTopic.trim(),
          brandVoiceName: activeBrandVoice.name,
          targetAudience: activeBrandVoice.targetAudience,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to generate campaign ideas.');
      }
      setIdeas(Array.isArray(json.data?.ideas) ? json.data.ideas : []);
      onShowToast('Ideas Ready', 'Select any angle to open it in the Generator.');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to reach the server.';
      onShowToast('Idea Error', message, 'error');
    } finally {
      setIsLoadingIdeas(false);
    }
  };

  const handleCopy = (item: GeneratedCopy) => {
    navigator.clipboard.writeText(item.content);
    setCopiedId(item.id);
    onShowToast('Copied', item.title);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const quickStarters = [
    'Luxury Instagram caption for organic matcha tea',
    'Cold outreach email for a boutique design studio',
    'Hero headline set for a minimalist furniture brand',
  ];

  return (
    <div className="space-y-8 sm:space-y-12 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl theme-card p-5 sm:p-8 lg:p-12 border theme-border">
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[var(--accent-primary)]/12 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-5 sm:space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-medium text-[var(--accent-primary)]">{activeBrandVoice.name}</span>
            <span aria-hidden="true">·</span>
            <span>{COPY_TEMPLATES.length} templates ready</span>
          </div>

          <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--text-primary)] leading-[1.15]">
            Where Words Become <span className="italic text-[var(--accent-primary)]">Art</span>.
          </h1>

          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
            Draft refined marketing copy, editorial articles, emails, and campaign ideas tuned to your brand voice.
          </p>

          {/* Quick Prompt Bar */}
          <form onSubmit={handleQuickSubmit}>
            <div className="flex flex-col sm:flex-row items-stretch gap-2.5 theme-subtle-bg p-2 rounded-2xl border theme-border">
              <input
                type="text"
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                placeholder="What would you like to write today?"
                className="flex-1 min-w-0 px-3 sm:px-4 py-2.5 sm:py-3 bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none"
              />
              <button
                type="submit"
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl theme-btn-primary text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Feather className="w-4 h-4" />
                <span>Start Draft</span>
              </button>
            </div>
          </form>

          {/* Quick Starters */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">Try:</span>
            {quickStarters.map((starter) => (
              <button
                key={starter}
                type="button"
                onClick={() => onOpenGeneratorWithPrompt(starter)}
                className="text-left px-3 py-1.5 rounded-lg theme-subtle-bg text-xs text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
              >
                {starter}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="theme-card p-4 sm:p-5 rounded-2xl border theme-border space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Words Created</span>
            <BookOpen className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
          </div>
          <p className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
            {totalWords.toLocaleString()}
          </p>
        </div>

        <div className="theme-card p-4 sm:p-5 rounded-2xl border theme-border space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Time Saved</span>
            <Clock className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
          </div>
          <p className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
            {timeSavedHours} hrs
          </p>
        </div>

        <div className="theme-card p-4 sm:p-5 rounded-2xl border theme-border space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Saved Drafts</span>
            <Zap className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
          </div>
          <p className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
            {history.length}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className="theme-card p-4 sm:p-5 rounded-2xl border theme-border space-y-2 text-left hover:border-[var(--border-active)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Active Voice</span>
            <ArrowRight className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
          </div>
          <p className="font-serif-display text-lg sm:text-xl font-bold text-[var(--text-primary)] truncate">
            {activeBrandVoice.name}
          </p>
        </button>
      </section>

      {/* New Feature: Campaign Idea Studio */}
      <section className="theme-card rounded-2xl sm:rounded-3xl p-5 sm:p-7 border theme-border space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-[var(--accent-primary)] shrink-0" />
              Campaign Idea Studio
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              Enter a product or theme to brainstorm four ready-to-write angles across channels.
            </p>
          </div>
        </div>

        <form onSubmit={handleGenerateIdeas} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={ideaTopic}
            onChange={(e) => setIdeaTopic(e.target.value)}
            placeholder="e.g. Autumn ceramic tea collection launch..."
            className="flex-1 min-w-0 px-4 py-2.5 rounded-xl theme-input text-sm"
          />
          <button
            type="submit"
            disabled={isLoadingIdeas}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl theme-btn-primary text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {isLoadingIdeas ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Brainstorming...</span>
              </>
            ) : (
              <span>Generate Ideas</span>
            )}
          </button>
        </form>

        {ideas.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {ideas.map((idea, idx) => (
              <div
                key={`${idea.title}-${idx}`}
                className="theme-subtle-bg p-4 rounded-xl border theme-border flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="text-xs text-[var(--accent-primary)] font-medium">
                    {idea.format}
                  </div>
                  <h3 className="font-serif-display text-base font-bold text-[var(--text-primary)]">
                    {idea.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {idea.prompt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenGeneratorWithPrompt(idea.prompt, idea.templateId)}
                  className="self-start inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  <span>Write this draft</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Filterable Templates Gallery */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[var(--text-primary)]">
              Copywriting Templates
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              Pick a starting structure tailored to your format.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('generator')}
            className="self-start sm:self-auto flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open Generator</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Category Filter Tabs (horizontally scrollable on phones) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {templateCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setTemplateCategory(cat.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                templateCategory === cat.id
                  ? 'theme-btn-primary'
                  : 'theme-btn-secondary text-[var(--text-secondary)]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredTemplates.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelectTemplate(tpl.id)}
              className="group text-left theme-card p-5 rounded-2xl border theme-border theme-card-hover cursor-pointer flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--text-muted)] capitalize">
                    {tpl.category}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[var(--accent-primary)] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
                <h3 className="font-serif-display text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                  {tpl.title}
                </h3>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                  {tpl.description}
                </p>
              </div>
              <span className="text-xs font-medium text-[var(--accent-primary)]">
                Use template
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Recent Creations */}
      {recentItems.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-serif-display text-2xl font-bold text-[var(--text-primary)]">
                Recent Drafts
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                Continue editing or copy your latest pieces.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className="flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>All History</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {recentItems.map((item) => (
              <div
                key={item.id}
                className="theme-card p-4 sm:p-6 rounded-2xl border theme-border space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span className="capitalize text-[var(--accent-primary)] font-medium">{item.tone}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{new Date(item.createdAt).toLocaleDateString()}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.wordCount} words</span>
                    </div>
                    <h3 className="font-serif-display text-lg font-bold text-[var(--text-primary)] truncate">
                      {item.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenCopyInGenerator(item)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl theme-btn-secondary text-xs font-medium whitespace-nowrap cursor-pointer"
                    >
                      <PenLine className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(item.id)}
                      className={`p-2 rounded-xl transition-colors cursor-pointer ${
                        item.isFavorite ? 'theme-btn-primary' : 'theme-btn-secondary'
                      }`}
                      title={item.isFavorite ? 'Remove favorite' : 'Save to favorites'}
                      aria-label={item.isFavorite ? 'Remove favorite' : 'Save to favorites'}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="p-2 rounded-xl theme-btn-secondary text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      title="Copy text"
                      aria-label="Copy text"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                  {item.content}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
