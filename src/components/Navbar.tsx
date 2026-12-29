import React, { useState, useEffect } from 'react';
import { AppTab, BrandVoice, ThemeMode } from '../types';
import { THEME_OPTIONS } from '../lib/theme';
import {
  Menu,
  X,
  Plus,
  Palette,
  Search,
  ChevronDown,
  Check,
} from 'lucide-react';

interface NavbarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  brandVoices: BrandVoice[];
  activeBrandVoice: BrandVoice;
  setActiveBrandVoice: (bv: BrandVoice) => void;
  onNewCopyRequest: () => void;
  currentTheme: ThemeMode;
  onOpenThemeModal: () => void;
  onOpenCommandPalette: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  brandVoices,
  activeBrandVoice,
  setActiveBrandVoice,
  onNewCopyRequest,
  currentTheme,
  onOpenThemeModal,
  onOpenCommandPalette,
}) => {
  const [isVoiceDropdownOpen, setIsVoiceDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const activeThemeObj = THEME_OPTIONS.find((t) => t.id === currentTheme) || THEME_OPTIONS[0];

  const navItems: { id: AppTab; label: string }[] = [
    { id: 'studio', label: 'Studio' },
    { id: 'generator', label: 'Generator' },
    { id: 'history', label: 'History' },
    { id: 'favorites', label: 'Favorites' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'settings', label: 'Settings' },
  ];

  // Lock background scroll while mobile drawer is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-[var(--bg-card)]/90 backdrop-blur-md border-b border-[var(--border-color)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 sm:gap-8 h-14 sm:h-16">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('studio');
              setIsMobileMenuOpen(false);
            }}
            className="font-serif-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer hover:text-[var(--accent-primary)] transition-colors"
          >
            InkBot
          </button>

          {/* Zone 2: Clean single-line typography navigation (desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-[17px] h-[2px] bg-[var(--accent-primary)] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Responsive actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl theme-btn-secondary text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
              title="Quick search (Cmd/Ctrl + K)"
              aria-label="Open quick search"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Search</span>
              <kbd className="hidden xl:inline text-[10px] font-mono opacity-75">⌘K</kbd>
            </button>

            <button
              type="button"
              onClick={onOpenThemeModal}
              className="hidden md:flex items-center justify-center p-2 rounded-xl theme-btn-secondary text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer"
              title={`Theme: ${activeThemeObj.name}`}
              aria-label="Change theme"
            >
              <Palette className="w-4 h-4 text-[var(--accent-primary)]" />
            </button>

            <button
              type="button"
              onClick={() => {
                onNewCopyRequest();
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl theme-btn-primary text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Copy</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-xl text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] shrink-0 cursor-pointer"
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-14 sm:top-16 bottom-0 z-50 bg-[var(--bg-canvas)]/95 backdrop-blur-lg border-t border-[var(--border-color)] overflow-y-auto animate-fade-in">
          <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
            {/* Navigation Links */}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'theme-btn-primary'
                        : 'text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && <Check className="w-4 h-4" />}
                  </button>
                );
              })}
            </nav>

            {/* Quick Search */}
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenCommandPalette();
              }}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl theme-btn-secondary text-sm text-[var(--text-secondary)] cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Search className="w-4 h-4 text-[var(--accent-primary)]" />
                Quick Search
              </span>
              <span className="text-xs text-[var(--text-muted)]">Templates & history</span>
            </button>

            {/* Brand Voice Switcher */}
            <div className="space-y-2 pt-4 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setIsVoiceDropdownOpen((prev) => !prev)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl theme-subtle-bg text-sm font-medium text-[var(--text-primary)] cursor-pointer"
              >
                <span className="truncate">Voice: {activeBrandVoice.name}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[var(--text-muted)] transition-transform ${
                    isVoiceDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isVoiceDropdownOpen && (
                <div className="space-y-1 pl-1">
                  {brandVoices.map((bv) => (
                    <button
                      key={bv.id}
                      type="button"
                      onClick={() => {
                        setActiveBrandVoice(bv);
                        setIsVoiceDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 rounded-xl text-xs transition-colors flex items-center justify-between cursor-pointer ${
                        bv.id === activeBrandVoice.id
                          ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] font-semibold border border-[var(--border-active)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]'
                      }`}
                    >
                      <span className="truncate">{bv.name}</span>
                      {bv.id === activeBrandVoice.id && (
                        <Check className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenThemeModal();
              }}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl theme-btn-secondary text-sm text-[var(--text-primary)] cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Palette className="w-4 h-4 text-[var(--accent-primary)]" />
                Theme: {activeThemeObj.name}
              </span>
              <span className="text-xs text-[var(--accent-primary)] font-medium">Change</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
