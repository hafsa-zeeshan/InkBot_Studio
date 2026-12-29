import React, { useState } from 'react';
import { GeneratedCopy } from '../types';
import { Bookmark, Copy, FileDown, Check, PenLine, Download } from 'lucide-react';

interface FavoritesViewProps {
  favorites: GeneratedCopy[];
  onToggleFavorite: (id: string) => void;
  onOpenExportModal: (copy: GeneratedCopy) => void;
  onOpenCopyInGenerator: (copy: GeneratedCopy) => void;
  onShowToast: (title: string, description?: string, type?: 'success' | 'error' | 'info') => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  favorites,
  onToggleFavorite,
  onOpenExportModal,
  onOpenCopyInGenerator,
  onShowToast,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (item: GeneratedCopy) => {
    navigator.clipboard.writeText(item.content);
    setCopiedId(item.id);
    onShowToast('Copied', item.title);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyAllFavorites = () => {
    if (favorites.length === 0) return;
    const compiled = favorites
      .map((f, i) => `## ${i + 1}. ${f.title} (${f.tone})\n\n${f.content}`)
      .join('\n\n---\n\n');
    navigator.clipboard.writeText(compiled);
    onShowToast('All Favorites Copied', `${favorites.length} saved drafts copied.`);
  };

  const handleDownloadAllFavorites = () => {
    if (favorites.length === 0) return;
    const compiled = favorites
      .map((f, i) => `# ${i + 1}. ${f.title}\n\n*${f.tone} · ${f.wordCount} words*\n\n${f.content}`)
      .join('\n\n---\n\n');
    const blob = new Blob([compiled], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inkbot-favorites-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onShowToast('Favorites Exported', `${favorites.length} drafts saved as Markdown.`);
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            Favorites
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            <span className="tabular-nums">{favorites.length}</span> bookmarked drafts ready to reuse
          </p>
        </div>

        {favorites.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyAllFavorites}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl theme-btn-secondary text-xs font-medium cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span>Copy All</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadAllFavorites}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl theme-btn-primary text-xs font-medium cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .md</span>
            </button>
          </div>
        )}
      </div>

      {favorites.length === 0 ? (
        <div className="theme-card rounded-2xl sm:rounded-3xl border theme-border p-10 text-center space-y-3">
          <Bookmark className="w-9 h-9 text-[var(--accent-primary)] mx-auto opacity-60" />
          <h3 className="font-serif-display text-xl font-bold text-[var(--text-primary)]">
            No Bookmarks Yet
          </h3>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-sm mx-auto">
            Bookmark any draft from Studio, Generator, or History to keep your best copy right here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {favorites.map((item) => (
            <article
              key={item.id}
              className="theme-card p-5 sm:p-6 rounded-2xl border theme-border flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span className="capitalize font-medium text-[var(--accent-primary)]">{item.tone}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.wordCount} words</span>
                    </div>
                    <h3 className="font-serif-display text-lg font-bold text-[var(--text-primary)] mt-1 break-words">
                      {item.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(item.id)}
                    className="p-2 rounded-xl theme-btn-primary shrink-0 cursor-pointer"
                    title="Remove bookmark"
                    aria-label="Remove bookmark"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>

                <div className="theme-subtle-bg p-4 rounded-xl border theme-border text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto">
                  {item.content}
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenCopyInGenerator(item)}
                  className="flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  <PenLine className="w-3.5 h-3.5" />
                  <span>Open in Generator</span>
                </button>

                <div className="flex items-center gap-2">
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
                  <button
                    type="button"
                    onClick={() => onOpenExportModal(item)}
                    className="p-2 rounded-xl theme-btn-secondary text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    title="Export"
                    aria-label="Export"
                  >
                    <FileDown className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
