import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppTab, GeneratedCopy, ThemeMode } from '../types';
import { COPY_TEMPLATES } from '../data/templates';
import { THEME_OPTIONS } from '../lib/theme';
import { Search, X, ArrowRight, FileText, Palette, LayoutGrid } from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  history: GeneratedCopy[];
  onNavigate: (tab: AppTab) => void;
  onSelectTemplate: (templateId: string) => void;
  onOpenCopyInGenerator: (copy: GeneratedCopy) => void;
  onSelectTheme: (theme: ThemeMode) => void;
}

interface PaletteItem {
  id: string;
  group: 'Navigation' | 'Templates' | 'Recent Copy' | 'Themes';
  title: string;
  subtitle?: string;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  history,
  onNavigate,
  onSelectTemplate,
  onOpenCopyInGenerator,
  onSelectTheme,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      const timer = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const items = useMemo<PaletteItem[]>(() => {
    const nav: PaletteItem[] = [
      { id: 'nav-studio', group: 'Navigation', title: 'Studio Dashboard', subtitle: 'Overview & campaign ideas', action: () => onNavigate('studio') },
      { id: 'nav-generator', group: 'Navigation', title: 'Copy Generator', subtitle: 'Compose and transform copy', action: () => onNavigate('generator') },
      { id: 'nav-history', group: 'Navigation', title: 'History Archive', subtitle: 'Search saved drafts', action: () => onNavigate('history') },
      { id: 'nav-favorites', group: 'Navigation', title: 'Favorites', subtitle: 'Bookmarked snippets', action: () => onNavigate('favorites') },
      { id: 'nav-analytics', group: 'Navigation', title: 'Writing Analytics', subtitle: 'Word volume & tone trends', action: () => onNavigate('analytics') },
      { id: 'nav-settings', group: 'Navigation', title: 'Settings & Brand Voices', subtitle: 'Themes, voices & backups', action: () => onNavigate('settings') },
    ];

    const templates: PaletteItem[] = COPY_TEMPLATES.map((tpl) => ({
      id: `tpl-${tpl.id}`,
      group: 'Templates',
      title: tpl.title,
      subtitle: tpl.category,
      action: () => onSelectTemplate(tpl.id),
    }));

    const recents: PaletteItem[] = history.slice(0, 8).map((item) => ({
      id: `hist-${item.id}`,
      group: 'Recent Copy',
      title: item.title,
      subtitle: `${item.wordCount} words · ${item.tone}`,
      action: () => onOpenCopyInGenerator(item),
    }));

    const themes: PaletteItem[] = THEME_OPTIONS.map((t) => ({
      id: `theme-${t.id}`,
      group: 'Themes',
      title: `Switch theme to ${t.name}`,
      subtitle: t.description,
      action: () => onSelectTheme(t.id),
    }));

    return [...nav, ...templates, ...recents, ...themes];
  }, [history, onNavigate, onSelectTemplate, onOpenCopyInGenerator, onSelectTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 14);
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  if (!isOpen) return null;

  const grouped = filtered.reduce<Record<string, PaletteItem[]>>((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  const renderGroupIcon = (group: string) => {
    if (group === 'Themes') return <Palette className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />;
    if (group === 'Navigation') return <LayoutGrid className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />;
    return <FileText className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24 bg-black/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl theme-card rounded-2xl border theme-border shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to templates, drafts, pages, or themes..."
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            aria-label="Close quick search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-2 space-y-3">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--text-muted)]">
              No matches found for "{query}".
            </div>
          ) : (
            (Object.entries(grouped) as [string, PaletteItem[]][]).map(([groupName, groupItems]) => (
              <div key={groupName} className="space-y-1">
                <div className="px-3 pt-1 text-[11px] font-medium text-[var(--text-muted)]">
                  {groupName}
                </div>
                {groupItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      item.action();
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {renderGroupIcon(item.group)}
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                          {item.title}
                        </div>
                        {item.subtitle && (
                          <div className="text-xs text-[var(--text-muted)] truncate">
                            {item.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
