import React, { useState, useMemo } from 'react';
import { GeneratedCopy, CopyCategory } from '../types';
import {
  Search,
  Bookmark,
  Copy,
  Trash2,
  Check,
  FileDown,
  PenLine,
  Download,
} from 'lucide-react';

interface HistoryViewProps {
  history: GeneratedCopy[];
  onToggleFavorite: (id: string) => void;
  onDeleteHistoryItem: (id: string) => void;
  onOpenExportModal: (copy: GeneratedCopy) => void;
  onOpenCopyInGenerator: (copy: GeneratedCopy) => void;
  onShowToast: (title: string, description?: string, type?: 'success' | 'error' | 'info') => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  onToggleFavorite,
  onDeleteHistoryItem,
  onOpenExportModal,
  onOpenCopyInGenerator,
  onShowToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CopyCategory>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'longest' | 'favorites'>('newest');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const categories: { id: CopyCategory; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'marketing', label: 'Marketing' },
    { id: 'content', label: 'Content' },
    { id: 'sales', label: 'Sales' },
    { id: 'website', label: 'Website' },
    { id: 'ecommerce', label: 'E-Commerce' },
    { id: 'creative', label: 'Creative' },
  ];

  const filteredHistory = useMemo(() => {
    const searchLower = searchTerm.trim().toLowerCase();
    const list = history.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesSearch =
        !searchLower ||
        item.title.toLowerCase().includes(searchLower) ||
        item.content.toLowerCase().includes(searchLower) ||
        item.tags.some((t) => t.toLowerCase().includes(searchLower));
      return matchesCategory && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'longest') return (b.wordCount || 0) - (a.wordCount || 0);
      if (sortBy === 'favorites') return Number(b.isFavorite) - Number(a.isFavorite);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [history, searchTerm, selectedCategory, sortBy]);

  const handleCopy = (item: GeneratedCopy) => {
    navigator.clipboard.writeText(item.content);
    setCopiedId(item.id);
    onShowToast('Copied', item.title);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportAllMarkdown = () => {
    if (filteredHistory.length === 0) return;
    const content = filteredHistory
      .map(
        (item) =>
          `# ${item.title}\n\n*${item.tone} · ${item.wordCount} words · ${new Date(item.createdAt).toLocaleDateString()}*\n\n${item.content}`
      )
      .join('\n\n---\n\n');
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inkbot-archive-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onShowToast('Archive Exported', `${filteredHistory.length} drafts saved as Markdown.`);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            Draft History
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            <span className="tabular-nums">{filteredHistory.length}</span> of{' '}
            <span className="tabular-nums">{history.length}</span> saved drafts
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search drafts or tags..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl theme-input text-xs sm:text-sm"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'longest' | 'favorites')}
            className="px-3 py-2.5 rounded-xl theme-input text-xs sm:text-sm cursor-pointer"
            aria-label="Sort drafts"
          >
            <option value="newest" className="bg-[var(--bg-card-solid)]">Newest first</option>
            <option value="longest" className="bg-[var(--bg-card-solid)]">Longest first</option>
            <option value="favorites" className="bg-[var(--bg-card-solid)]">Favorites first</option>
          </select>

          {filteredHistory.length > 0 && (
            <button
              type="button"
              onClick={handleExportAllMarkdown}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl theme-btn-secondary text-xs font-medium whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span>Export All</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 border-b border-[var(--border-subtle)]">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === cat.id
                ? 'theme-btn-primary'
                : 'theme-btn-secondary text-[var(--text-secondary)]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Items */}
      {filteredHistory.length === 0 ? (
        <div className="theme-card rounded-2xl sm:rounded-3xl border theme-border p-10 text-center space-y-3">
          <h3 className="font-serif-display text-xl font-bold text-[var(--text-primary)]">
            No Matching Drafts
          </h3>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Adjust your search or category filter, or create a new draft in the Generator.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredHistory.map((item) => (
            <article
              key={item.id}
              className="theme-card p-4 sm:p-6 rounded-2xl border theme-border space-y-3.5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span className="capitalize font-medium text-[var(--accent-primary)]">{item.tone}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{new Date(item.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h3 className="font-serif-display text-lg font-bold text-[var(--text-primary)] break-words">
                    {item.title}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenCopyInGenerator(item)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl theme-btn-secondary text-xs font-medium cursor-pointer"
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
                    title="Toggle favorite"
                    aria-label="Toggle favorite"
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

                  <button
                    type="button"
                    onClick={() => onOpenExportModal(item)}
                    className="p-2 rounded-xl theme-btn-secondary text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    title="Export"
                    aria-label="Export"
                  >
                    <FileDown className="w-4 h-4" />
                  </button>

                  {pendingDeleteId === item.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteHistoryItem(item.id);
                        setPendingDeleteId(null);
                        onShowToast('Deleted', 'Draft removed from history.', 'info');
                      }}
                      className="px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-medium cursor-pointer"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setPendingDeleteId(item.id);
                        setTimeout(() => setPendingDeleteId((curr) => (curr === item.id ? null : curr)), 3500);
                      }}
                      className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors cursor-pointer"
                      title="Delete draft"
                      aria-label="Delete draft"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="theme-subtle-bg p-3.5 sm:p-4 rounded-xl border theme-border text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto">
                {item.content}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span className="tabular-nums">
                  {item.wordCount} words · {item.characterCount} characters
                </span>
                {item.tags.length > 0 && (
                  <span className="truncate max-w-full">
                    {item.tags.slice(0, 4).join(' · ')}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
