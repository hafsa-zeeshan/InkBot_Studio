import React, { useState, useEffect, useCallback } from 'react';
import { AppTab, GeneratedCopy, BrandVoice, ThemeMode } from './types';
import {
  getStoredHistory,
  saveHistory,
  getStoredBrandVoices,
  saveBrandVoices,
  DEFAULT_BRAND_VOICES,
} from './lib/storage';
import { getStoredTheme, saveStoredTheme, applyThemeToElement } from './lib/theme';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { GeneratorView } from './components/GeneratorView';
import { HistoryView } from './components/HistoryView';
import { FavoritesView } from './components/FavoritesView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsView } from './components/SettingsView';
import { ExportModal } from './components/ExportModal';
import { ThemeSelectorModal } from './components/ThemeSelector';
import { CommandPalette } from './components/CommandPalette';
import { Toast, ToastMessage } from './components/Toast';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('studio');
  const [history, setHistory] = useState<GeneratedCopy[]>([]);
  const [brandVoices, setBrandVoices] = useState<BrandVoice[]>([]);
  const [activeBrandVoice, setActiveBrandVoice] = useState<BrandVoice>(DEFAULT_BRAND_VOICES[0]);

  // Theme & Modals
  const [themeMode, setThemeMode] = useState<ThemeMode>('cyber-obsidian');
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Generator pre-fill inputs
  const [generatorPrompt, setGeneratorPrompt] = useState<string>('');
  const [generatorTemplateId, setGeneratorTemplateId] = useState<string | undefined>(undefined);
  const [generatorInitialCopy, setGeneratorInitialCopy] = useState<GeneratedCopy | null>(null);

  // Modals & Notifications
  const [exportModalCopy, setExportModalCopy] = useState<GeneratedCopy | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Load persistent storage on mount
  useEffect(() => {
    const loadedHistory = getStoredHistory();
    setHistory(loadedHistory);

    const loadedVoices = getStoredBrandVoices();
    setBrandVoices(loadedVoices);
    if (loadedVoices.length > 0) {
      setActiveBrandVoice(loadedVoices[0]);
    }

    const savedTheme = getStoredTheme();
    setThemeMode(savedTheme);
    applyThemeToElement(savedTheme);
  }, []);

  // Global Cmd/Ctrl + K shortcut for Quick Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectTheme = useCallback((newTheme: ThemeMode) => {
    setThemeMode(newTheme);
    saveStoredTheme(newTheme);
    applyThemeToElement(newTheme);
  }, []);

  const showToast = useCallback(
    (title: string, description?: string, type: 'success' | 'error' | 'info' = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, description }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSaveGeneratedCopy = (newCopy: GeneratedCopy) => {
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.id !== newCopy.id);
      const updated = [newCopy, ...filtered];
      saveHistory(updated);
      return updated;
    });
  };

  const handleToggleFavorite = (id: string) => {
    setHistory((prev) => {
      const updated = prev.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      );
      saveHistory(updated);
      return updated;
    });
    setGeneratorInitialCopy((curr) =>
      curr && curr.id === id ? { ...curr, isFavorite: !curr.isFavorite } : curr
    );
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      saveHistory(updated);
      return updated;
    });
    setGeneratorInitialCopy((curr) => (curr && curr.id === id ? null : curr));
  };

  const handleSaveBrandVoice = (voice: BrandVoice) => {
    setBrandVoices((prev) => {
      const exists = prev.some((v) => v.id === voice.id);
      const updated = exists
        ? prev.map((v) => (v.id === voice.id ? voice : v))
        : [...prev, voice];
      saveBrandVoices(updated);
      return updated;
    });
  };

  const handleDeleteBrandVoice = (id: string) => {
    setBrandVoices((prev) => {
      const updated = prev.filter((v) => v.id !== id);
      saveBrandVoices(updated);
      if (activeBrandVoice.id === id && updated.length > 0) {
        setActiveBrandVoice(updated[0]);
      }
      return updated;
    });
  };

  const handleImportBackup = (data: { history: GeneratedCopy[]; brandVoices: BrandVoice[] }) => {
    if (data.history.length > 0) {
      setHistory(data.history);
      saveHistory(data.history);
    }
    if (data.brandVoices.length > 0) {
      setBrandVoices(data.brandVoices);
      saveBrandVoices(data.brandVoices);
      setActiveBrandVoice(data.brandVoices[0]);
    }
  };

  const handleSelectTemplate = (templateId: string) => {
    setGeneratorInitialCopy(null);
    setGeneratorPrompt('');
    setGeneratorTemplateId(templateId);
    setActiveTab('generator');
  };

  const handleOpenGeneratorWithPrompt = (prompt: string, templateId?: string) => {
    setGeneratorInitialCopy(null);
    setGeneratorPrompt(prompt);
    setGeneratorTemplateId(templateId);
    setActiveTab('generator');
  };

  const handleOpenCopyInGenerator = (copy: GeneratedCopy) => {
    setGeneratorInitialCopy(copy);
    setGeneratorPrompt(copy.originalPrompt);
    setGeneratorTemplateId(copy.templateId);
    setActiveTab('generator');
  };

  const handleNewCopyRequest = () => {
    setGeneratorInitialCopy(null);
    setGeneratorPrompt('');
    setGeneratorTemplateId(undefined);
    setActiveTab('generator');
  };

  const favorites = history.filter((item) => item.isFavorite);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-300 font-sans-body">
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          brandVoices={brandVoices}
          activeBrandVoice={activeBrandVoice}
          setActiveBrandVoice={setActiveBrandVoice}
          onNewCopyRequest={handleNewCopyRequest}
          currentTheme={themeMode}
          onOpenThemeModal={() => setIsThemeModalOpen(true)}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
          {activeTab === 'studio' && (
            <DashboardView
              history={history}
              onSelectTemplate={handleSelectTemplate}
              onOpenGeneratorWithPrompt={handleOpenGeneratorWithPrompt}
              onOpenCopyInGenerator={handleOpenCopyInGenerator}
              setActiveTab={setActiveTab}
              onToggleFavorite={handleToggleFavorite}
              onShowToast={showToast}
              activeBrandVoice={activeBrandVoice}
            />
          )}

          {activeTab === 'generator' && (
            <GeneratorView
              initialPrompt={generatorPrompt}
              initialTemplateId={generatorTemplateId}
              initialCopy={generatorInitialCopy}
              activeBrandVoice={activeBrandVoice}
              onSaveGeneratedCopy={handleSaveGeneratedCopy}
              onToggleFavorite={handleToggleFavorite}
              onOpenExportModal={(copy) => setExportModalCopy(copy)}
              onShowToast={showToast}
            />
          )}

          {activeTab === 'history' && (
            <HistoryView
              history={history}
              onToggleFavorite={handleToggleFavorite}
              onDeleteHistoryItem={handleDeleteHistoryItem}
              onOpenExportModal={(copy) => setExportModalCopy(copy)}
              onOpenCopyInGenerator={handleOpenCopyInGenerator}
              onShowToast={showToast}
            />
          )}

          {activeTab === 'favorites' && (
            <FavoritesView
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              onOpenExportModal={(copy) => setExportModalCopy(copy)}
              onOpenCopyInGenerator={handleOpenCopyInGenerator}
              onShowToast={showToast}
            />
          )}

          {activeTab === 'analytics' && <AnalyticsView history={history} />}

          {activeTab === 'settings' && (
            <SettingsView
              history={history}
              brandVoices={brandVoices}
              activeBrandVoice={activeBrandVoice}
              setActiveBrandVoice={setActiveBrandVoice}
              onSaveBrandVoice={handleSaveBrandVoice}
              onDeleteBrandVoice={handleDeleteBrandVoice}
              onImportBackup={handleImportBackup}
              currentTheme={themeMode}
              onSelectTheme={handleSelectTheme}
              onShowToast={showToast}
            />
          )}
        </main>

        <footer className="border-t border-[var(--border-subtle)] py-5 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>InkBot Studio</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setIsCommandPaletteOpen(true)}
                className="hover:text-[var(--text-primary)] cursor-pointer"
              >
                Quick Search (⌘K)
              </button>
              <button
                type="button"
                onClick={() => setIsThemeModalOpen(true)}
                className="hover:text-[var(--text-primary)] cursor-pointer"
              >
                Themes
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="hover:text-[var(--text-primary)] cursor-pointer"
              >
                Backups
              </button>
            </div>
          </div>
        </footer>

        <ExportModal
          copy={exportModalCopy}
          onClose={() => setExportModalCopy(null)}
          onShowToast={showToast}
        />

        <ThemeSelectorModal
          isOpen={isThemeModalOpen}
          onClose={() => setIsThemeModalOpen(false)}
          currentTheme={themeMode}
          onSelectTheme={handleSelectTheme}
        />

        <CommandPalette
          isOpen={isCommandPaletteOpen}
          onClose={() => setIsCommandPaletteOpen(false)}
          history={history}
          onNavigate={setActiveTab}
          onSelectTemplate={handleSelectTemplate}
          onOpenCopyInGenerator={handleOpenCopyInGenerator}
          onSelectTheme={handleSelectTheme}
        />

        <Toast toasts={toasts} onDismiss={handleDismissToast} />
      </div>
    </ErrorBoundary>
  );
}
