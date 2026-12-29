import React, { useEffect } from 'react';
import { ThemeMode } from '../types';
import { THEME_OPTIONS } from '../lib/theme';
import { Palette, Check, X } from 'lucide-react';

interface ThemeSelectorProps {
  currentTheme: ThemeMode;
  onSelectTheme: (theme: ThemeMode) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const ThemeSelectorModal: React.FC<ThemeSelectorProps> = ({
  currentTheme,
  onSelectTheme,
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl theme-card rounded-2xl sm:rounded-3xl p-5 sm:p-7 space-y-5 relative border theme-border shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h3 className="font-serif-display text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Palette className="w-5 h-5 text-[var(--accent-primary)]" />
              Studio Themes
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Changes save automatically in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            aria-label="Close theme selector"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
          {THEME_OPTIONS.map((theme) => {
            const isSelected = currentTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => {
                  onSelectTheme(theme.id);
                  onClose();
                }}
                className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? 'border-[var(--accent-primary)] bg-[var(--bg-subtle)] ring-1 ring-[var(--accent-ring)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--border-active)]'
                }`}
              >
                <div className="space-y-1.5 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-serif-display font-bold text-base text-[var(--text-primary)]">
                      {theme.name}
                    </h4>
                    {isSelected && (
                      <Check className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {theme.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)] w-full">
                  <div className={`w-5 h-5 rounded-md ${theme.previewBg} border border-[var(--border-color)] shrink-0`} />
                  <div className={`h-2.5 flex-1 rounded-full ${theme.previewAccent}`} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
