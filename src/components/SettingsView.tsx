import React, { useState, useRef } from 'react';
import { BrandVoice, GeneratedCopy, ToneOption, ThemeMode } from '../types';
import { THEME_OPTIONS } from '../lib/theme';
import { TONE_DETAILS } from '../data/tones';
import { exportStudioBackup, parseStudioBackup } from '../lib/storage';
import { Plus, Check, Trash2, Download, Upload, Pencil } from 'lucide-react';

interface SettingsViewProps {
  history: GeneratedCopy[];
  brandVoices: BrandVoice[];
  activeBrandVoice: BrandVoice;
  setActiveBrandVoice: (bv: BrandVoice) => void;
  onSaveBrandVoice: (bv: BrandVoice) => void;
  onDeleteBrandVoice: (id: string) => void;
  onImportBackup: (data: { history: GeneratedCopy[]; brandVoices: BrandVoice[] }) => void;
  currentTheme: ThemeMode;
  onSelectTheme: (theme: ThemeMode) => void;
  onShowToast: (title: string, description?: string, type?: 'success' | 'error' | 'info') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  history,
  brandVoices,
  activeBrandVoice,
  setActiveBrandVoice,
  onSaveBrandVoice,
  onDeleteBrandVoice,
  onImportBackup,
  currentTheme,
  onSelectTheme,
  onShowToast,
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [keywords, setKeywords] = useState('');
  const [avoidWords, setAvoidWords] = useState('');
  const [tonePreference, setTonePreference] = useState<ToneOption>('luxury');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setName('');
    setDescription('');
    setTargetAudience('');
    setKeywords('');
    setAvoidWords('');
    setTonePreference('luxury');
  };

  const handleOpenEdit = (bv: BrandVoice) => {
    setEditingId(bv.id);
    setName(bv.name);
    setDescription(bv.description);
    setTargetAudience(bv.targetAudience);
    setKeywords((bv.keywordsToInclude || []).join(', '));
    setAvoidWords((bv.avoidWords || []).join(', '));
    setTonePreference(bv.tonePreference);
    setIsFormOpen(true);
  };

  const handleSubmitVoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      onShowToast('Name Required', 'Give your brand voice a clear name.', 'info');
      return;
    }

    const existing = editingId ? brandVoices.find((v) => v.id === editingId) : undefined;
    const savedVoice: BrandVoice = {
      id: editingId || `bv-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || 'Custom brand voice profile.',
      targetAudience: targetAudience.trim() || 'General audience',
      keywordsToInclude: keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      avoidWords: avoidWords
        .split(',')
        .map((w) => w.trim())
        .filter(Boolean),
      tonePreference,
      isDefault: existing?.isDefault,
    };

    onSaveBrandVoice(savedVoice);
    setActiveBrandVoice(savedVoice);
    resetForm();
    onShowToast(
      editingId ? 'Brand Voice Updated' : 'Brand Voice Saved',
      `${savedVoice.name} is now active.`
    );
  };

  const handleExportBackup = () => {
    const json = exportStudioBackup(history, brandVoices);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inkbot-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onShowToast('Backup Downloaded', 'Saved your drafts and brand voices as JSON.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseStudioBackup(text);
      if (!parsed) {
        onShowToast('Invalid Backup', 'Select a valid InkBot JSON backup file.', 'error');
        return;
      }
      onImportBackup(parsed);
      onShowToast(
        'Backup Restored',
        `Loaded ${parsed.history.length} drafts and ${parsed.brandVoices.length} brand voices.`
      );
    } catch {
      onShowToast('Import Failed', 'Unable to read the selected file.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-10 pb-16">
      {/* Studio Theme Section */}
      <section className="space-y-4">
        <div>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            Studio Theme
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Choose a visual theme tailored to your workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {THEME_OPTIONS.map((theme) => {
            const isSelected = currentTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => {
                  onSelectTheme(theme.id);
                  onShowToast('Theme Updated', `Switched to ${theme.name}.`);
                }}
                className={`p-4 sm:p-5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'theme-card border-[var(--accent-primary)] ring-1 ring-[var(--accent-ring)]'
                    : 'theme-card border-[var(--border-color)] hover:border-[var(--border-active)]'
                }`}
              >
                <div className="space-y-1.5 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif-display text-lg font-bold text-[var(--text-primary)]">
                      {theme.name}
                    </h3>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] shrink-0">
                        <Check className="w-3.5 h-3.5" /> Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {theme.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)] w-full">
                  <div className={`w-6 h-6 rounded-md ${theme.previewBg} border border-[var(--border-color)] shrink-0`} />
                  <div className={`h-2.5 flex-1 rounded-full ${theme.previewAccent}`} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Brand Voice Management */}
      <section className="space-y-5 pt-6 border-t border-[var(--border-subtle)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Brand Voices
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              Define vocabulary and tone rules automatically applied when generating copy.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (isFormOpen) {
                resetForm();
              } else {
                setIsFormOpen(true);
              }
            }}
            className="self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 rounded-xl theme-btn-primary text-xs font-medium whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{isFormOpen ? 'Close Form' : 'New Brand Voice'}</span>
          </button>
        </div>

        {isFormOpen && (
          <form
            onSubmit={handleSubmitVoice}
            className="theme-card p-5 sm:p-7 rounded-2xl border border-[var(--border-active)] space-y-5 animate-fade-in"
          >
            <h3 className="font-serif-display text-xl font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-3">
              {editingId ? 'Edit Brand Voice' : 'Create Brand Voice'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--text-primary)]">Voice Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Studio Editorial"
                  className="w-full px-3.5 py-2.5 rounded-xl theme-input text-xs sm:text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--text-primary)]">Default Tone</label>
                <select
                  value={tonePreference}
                  onChange={(e) => setTonePreference(e.target.value as ToneOption)}
                  className="w-full px-3.5 py-2.5 rounded-xl theme-input text-xs sm:text-sm cursor-pointer"
                >
                  {TONE_DETAILS.map((t) => (
                    <option key={t.id} value={t.id} className="bg-[var(--bg-card-solid)]">
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
                <label className="text-xs font-semibold text-[var(--text-primary)]">Target Audience</label>
                <input
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="e.g. Founders, homebuyers"
                  className="w-full px-3.5 py-2.5 rounded-xl theme-input text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text-primary)]">Style Guidance</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Crisp, direct, warm, focused on tangible craft"
                className="w-full px-3.5 py-2.5 rounded-xl theme-input text-xs sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--text-primary)]">
                  Preferred Words (comma separated)
                </label>
                <input
                  type="text"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="crafted, timeless, calm"
                  className="w-full px-3.5 py-2.5 rounded-xl theme-input text-xs sm:text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--text-primary)]">
                  Words to Avoid (comma separated)
                </label>
                <input
                  type="text"
                  value={avoidWords}
                  onChange={(e) => setAvoidWords(e.target.value)}
                  placeholder="synergy, unleash, disruptive"
                  className="w-full px-3.5 py-2.5 rounded-xl theme-input text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 rounded-xl text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl theme-btn-primary text-xs font-medium cursor-pointer"
              >
                {editingId ? 'Save Changes' : 'Save Voice'}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {brandVoices.map((bv) => {
            const isActive = bv.id === activeBrandVoice.id;
            return (
              <div
                key={bv.id}
                className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 ${
                  isActive
                    ? 'theme-card border-[var(--accent-primary)] ring-1 ring-[var(--accent-ring)]'
                    : 'theme-card border-[var(--border-color)]'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[var(--accent-primary)] font-medium capitalize">
                      {bv.tonePreference}
                    </span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                        <Check className="w-3.5 h-3.5" /> Active
                      </span>
                    )}
                  </div>

                  <h4 className="font-serif-display text-lg font-bold text-[var(--text-primary)]">
                    {bv.name}
                  </h4>

                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {bv.description}
                  </p>

                  <div className="text-xs text-[var(--text-secondary)] space-y-1 theme-subtle-bg p-3 rounded-xl border theme-border">
                    <div>
                      <span className="font-medium text-[var(--text-primary)]">Audience:</span>{' '}
                      {bv.targetAudience}
                    </div>
                    {bv.keywordsToInclude?.length > 0 && (
                      <div>
                        <span className="font-medium text-[var(--text-primary)]">Include:</span>{' '}
                        {bv.keywordsToInclude.join(', ')}
                      </div>
                    )}
                    {bv.avoidWords?.length > 0 && (
                      <div>
                        <span className="font-medium text-[var(--text-primary)]">Avoid:</span>{' '}
                        {bv.avoidWords.join(', ')}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                  {!isActive ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveBrandVoice(bv);
                        onShowToast('Active Voice Updated', `Now using ${bv.name}.`);
                      }}
                      className="text-xs font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
                    >
                      Set Active
                    </button>
                  ) : (
                    <span className="text-xs text-[var(--text-muted)]">Selected</span>
                  )}

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(bv)}
                      className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                      title="Edit voice"
                      aria-label="Edit voice"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    {!bv.isDefault && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteBrandVoice(bv.id);
                          onShowToast('Voice Removed', `Deleted ${bv.name}.`, 'info');
                        }}
                        className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 cursor-pointer"
                        title="Delete voice"
                        aria-label="Delete voice"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Backup & Portability */}
      <section className="space-y-4 pt-6 border-t border-[var(--border-subtle)]">
        <div>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            Backup & Restore
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Save your drafts and brand voices to a JSON file or restore them on another device.
          </p>
        </div>

        <div className="theme-card p-5 sm:p-6 rounded-2xl border theme-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Currently storing{' '}
            <span className="font-semibold text-[var(--text-primary)] tabular-nums">
              {history.length}
            </span>{' '}
            drafts and{' '}
            <span className="font-semibold text-[var(--text-primary)] tabular-nums">
              {brandVoices.length}
            </span>{' '}
            brand voices locally in this browser.
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl theme-btn-secondary text-xs font-medium whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span>Import JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExportBackup}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl theme-btn-primary text-xs font-medium whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Backup</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
