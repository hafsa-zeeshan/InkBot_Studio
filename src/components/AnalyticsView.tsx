import React from 'react';
import { GeneratedCopy } from '../types';
import { calculateAnalytics } from '../lib/storage';
import { Clock, BookOpen, Bookmark, BarChart2 } from 'lucide-react';

interface AnalyticsViewProps {
  history: GeneratedCopy[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ history }) => {
  const analytics = calculateAnalytics(history);
  const maxDailyWords = Math.max(1, ...analytics.weeklyActivity.map((d) => d.words));

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      <div>
        <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
          Writing Analytics
        </h2>
        <p className="text-xs sm:text-sm text-[var(--text-muted)]">
          Real counts calculated directly from your saved drafts.
        </p>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="theme-card p-4 sm:p-6 rounded-2xl border theme-border space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Total Words</span>
            <BookOpen className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
          </div>
          <p className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
            {analytics.totalWords.toLocaleString()}
          </p>
          <p className="text-xs text-[var(--text-muted)] tabular-nums">
            Avg {analytics.averageWords} per draft
          </p>
        </div>

        <div className="theme-card p-4 sm:p-6 rounded-2xl border theme-border space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Time Saved</span>
            <Clock className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
          </div>
          <p className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
            {analytics.timeSavedHours} hrs
          </p>
          <p className="text-xs text-[var(--text-muted)]">Est. at 20 words/min</p>
        </div>

        <div className="theme-card p-4 sm:p-6 rounded-2xl border theme-border space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Total Drafts</span>
            <BarChart2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
          </div>
          <p className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
            {analytics.totalCopies}
          </p>
          <p className="text-xs text-[var(--text-muted)] truncate">
            Top: {analytics.topCategory}
          </p>
        </div>

        <div className="theme-card p-4 sm:p-6 rounded-2xl border theme-border space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Bookmarked</span>
            <Bookmark className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
          </div>
          <p className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
            {analytics.favoritesCount}
          </p>
          <p className="text-xs text-[var(--text-muted)]">Saved favorites</p>
        </div>
      </div>

      {/* Charts & Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Last 7 Days Activity */}
        <div className="theme-card p-5 sm:p-7 rounded-2xl border theme-border space-y-5">
          <div>
            <h3 className="font-serif-display text-xl font-bold text-[var(--text-primary)]">
              Last 7 Days Output
            </h3>
            <p className="text-xs text-[var(--text-muted)]">Actual words created per day</p>
          </div>

          <div className="flex items-end justify-between gap-2 h-48 pt-6 border-b border-[var(--border-subtle)] px-1">
            {analytics.weeklyActivity.map((w, idx) => {
              const heightPct = w.words > 0 ? Math.max(10, Math.round((w.words / maxDailyWords) * 100)) : 4;
              return (
                <div key={`${w.day}-${idx}`} className="flex flex-col items-center gap-2 flex-1 min-w-0">
                  <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                    {w.words > 0 ? w.words : ''}
                  </span>
                  <div className="w-full max-w-[34px] theme-subtle-bg rounded-t-lg overflow-hidden h-32 flex items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        w.words > 0 ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-subtle)]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-[var(--text-muted)]">{w.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tone Distribution */}
        <div className="theme-card p-5 sm:p-7 rounded-2xl border theme-border space-y-5">
          <div>
            <h3 className="font-serif-display text-xl font-bold text-[var(--text-primary)]">
              Tone Distribution
            </h3>
            <p className="text-xs text-[var(--text-muted)]">Styles used across your saved drafts</p>
          </div>

          {analytics.toneDistribution.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-8 text-center">
              Generate drafts to see your tone breakdown.
            </p>
          ) : (
            <div className="space-y-4">
              {analytics.toneDistribution.map((t) => (
                <div key={t.tone} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium text-[var(--text-primary)]">
                    <span>{t.tone}</span>
                    <span className="tabular-nums text-[var(--text-muted)]">
                      {t.percentage}% ({t.count})
                    </span>
                  </div>
                  <div className="w-full h-2.5 theme-subtle-bg rounded-full overflow-hidden border theme-border">
                    <div
                      className="h-full bg-[var(--accent-primary)] rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(t.percentage, 4)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Category Breakdown */}
      {analytics.categoryDistribution.length > 0 && (
        <div className="theme-card p-5 sm:p-7 rounded-2xl border theme-border space-y-4">
          <div>
            <h3 className="font-serif-display text-xl font-bold text-[var(--text-primary)]">
              By Category
            </h3>
            <p className="text-xs text-[var(--text-muted)]">Distribution across copywriting formats</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {analytics.categoryDistribution.map((cat) => (
              <div key={cat.category} className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium text-[var(--text-primary)]">
                  <span>{cat.category}</span>
                  <span className="tabular-nums text-[var(--text-muted)]">
                    {cat.count} ({cat.percentage}%)
                  </span>
                </div>
                <div className="w-full h-2 theme-subtle-bg rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent-primary)] rounded-full"
                    style={{ width: `${Math.max(cat.percentage, 5)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
