import React, { useState, useEffect, useRef } from 'react';
import { GeneratedCopy, ToneOption, BrandVoice, CopyTemplate, TransformAction } from '../types';
import { COPY_TEMPLATES } from '../data/templates';
import { TONE_DETAILS } from '../data/tones';
import {
  Feather,
  Copy,
  Bookmark,
  Check,
  RotateCcw,
  Maximize2,
  Minimize2,
  Globe,
  List,
  Zap,
  Plus,
  Loader2,
  FileDown,
  X,
  Undo2,
  Pencil,
  Save,
  Volume2,
  VolumeX,
  SpellCheck,
  Sparkles,
  Search,
} from 'lucide-react';

interface GeneratorViewProps {
  initialPrompt?: string;
  initialTemplateId?: string;
  initialCopy?: GeneratedCopy | null;
  activeBrandVoice: BrandVoice;
  onSaveGeneratedCopy: (copy: GeneratedCopy) => void;
  onToggleFavorite: (id: string) => void;
  onOpenExportModal: (copy: GeneratedCopy) => void;
  onShowToast: (title: string, description?: string, type?: 'success' | 'error' | 'info') => void;
}

function estimateReadingTime(words: number): string {
  const seconds = Math.max(10, Math.round((words / 220) * 60));
  if (seconds < 60) return `${seconds} sec read`;
  const mins = Math.ceil(seconds / 60);
  return `${mins} min read`;
}

export const GeneratorView: React.FC<GeneratorViewProps> = ({
  initialPrompt = '',
  initialTemplateId,
  initialCopy = null,
  activeBrandVoice,
  onSaveGeneratedCopy,
  onToggleFavorite,
  onOpenExportModal,
  onShowToast,
}) => {
  // Input State
  const [selectedTemplate, setSelectedTemplate] = useState<CopyTemplate>(
    COPY_TEMPLATES.find((t) => t.id === initialTemplateId) || COPY_TEMPLATES[0]
  );
  const [prompt, setPrompt] = useState(initialPrompt || selectedTemplate.defaultPrompt);
  const [selectedTone, setSelectedTone] = useState<ToneOption>(activeBrandVoice.tonePreference || 'luxury');
  const [targetAudience, setTargetAudience] = useState(
    selectedTemplate.suggestedAudience || activeBrandVoice.targetAudience || ''
  );
  const [keywords, setKeywords] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState('');
  const [wordCount, setWordCount] = useState<number>(250);
  const [includeCallToAction, setIncludeCallToAction] = useState<boolean>(true);

  // Mobile/Tablet Pane Switcher
  const [mobilePane, setMobilePane] = useState<'compose' | 'result'>(initialCopy ? 'result' : 'compose');

  // Output & Editing State
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTransforming, setIsTransforming] = useState(false);
  const [activeOutputTab, setActiveOutputTab] = useState<'content' | 'headlines' | 'takeaways'>('content');
  const [currentCopy, setCurrentCopy] = useState<GeneratedCopy | null>(initialCopy);
  const [draftVersions, setDraftVersions] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editableText, setEditableText] = useState(initialCopy?.content || '');
  const [copied, setCopied] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('French');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Sync external pre-filled copy
  useEffect(() => {
    if (initialCopy) {
      setCurrentCopy(initialCopy);
      setPrompt(initialCopy.originalPrompt);
      setSelectedTone(initialCopy.tone);
      setEditableText(initialCopy.content);
      setDraftVersions([]);
      setIsEditing(false);
      setActiveOutputTab('content');
      if (initialCopy.templateId) {
        const matched = COPY_TEMPLATES.find((t) => t.id === initialCopy.templateId);
        if (matched) setSelectedTemplate(matched);
      }
      setMobilePane('result');
    }
  }, [initialCopy]);

  useEffect(() => {
    if (initialTemplateId && !initialCopy) {
      const found = COPY_TEMPLATES.find((t) => t.id === initialTemplateId);
      if (found) {
        setSelectedTemplate(found);
        if (!initialPrompt) setPrompt(found.defaultPrompt);
        if (found.suggestedAudience) setTargetAudience(found.suggestedAudience);
      }
    }
  }, [initialTemplateId, initialPrompt, initialCopy]);

  useEffect(() => {
    if (initialPrompt && !initialCopy) {
      setPrompt(initialPrompt);
      setMobilePane('compose');
    }
  }, [initialPrompt, initialCopy]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleTemplateChange = (templateId: string) => {
    const found = COPY_TEMPLATES.find((t) => t.id === templateId);
    if (found) {
      setSelectedTemplate(found);
      setPrompt(found.defaultPrompt);
      if (found.suggestedAudience) setTargetAudience(found.suggestedAudience);
    }
  };

  const handleAddKeyword = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    e.preventDefault();
    const cleaned = keywordInput.trim();
    if (cleaned && !keywords.includes(cleaned)) {
      setKeywords((prev) => [...prev, cleaned]);
      setKeywordInput('');
    }
  };

  const handleRemoveKeyword = (kw: string) => {
    setKeywords((prev) => prev.filter((k) => k !== kw));
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      onShowToast('Missing Prompt', 'Enter a short brief describing what to write.', 'info');
      return;
    }

    setIsGenerating(true);
    stopSpeech();
    setIsEditing(false);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          templateTitle: selectedTemplate.title,
          category: selectedTemplate.category,
          tone: selectedTone,
          targetAudience,
          keywords,
          voiceKeywords: activeBrandVoice.keywordsToInclude || [],
          avoidWords: activeBrandVoice.avoidWords || [],
          approxWords: wordCount,
          brandVoiceName: activeBrandVoice.name,
          brandVoiceDescription: activeBrandVoice.description,
          includeCallToAction,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to generate copy.');
      }

      const data = json.data;
      const textContent = typeof data.content === 'string' ? data.content : '';
      const words = textContent.split(/\s+/).filter(Boolean).length;
      const shortBrief = prompt.trim().length > 36 ? `${prompt.trim().slice(0, 36)}...` : prompt.trim();

      const newCopyItem: GeneratedCopy = {
        id: `copy-${Date.now()}`,
        title: `${selectedTemplate.title}: ${shortBrief}`,
        category: selectedTemplate.category,
        templateId: selectedTemplate.id,
        originalPrompt: prompt.trim(),
        tone: selectedTone,
        content: textContent,
        headlineVariations: Array.isArray(data.headlineVariations) ? data.headlineVariations : [],
        keyTakeaways: Array.isArray(data.keyTakeaways) ? data.keyTakeaways : [],
        readabilityScore: typeof data.readabilityScore === 'number' ? data.readabilityScore : 90,
        estimatedReadingTime:
          typeof data.estimatedReadingTime === 'string' ? data.estimatedReadingTime : estimateReadingTime(words),
        wordCount: words,
        characterCount: textContent.length,
        createdAt: new Date().toISOString(),
        isFavorite: false,
        tags: Array.from(new Set([selectedTemplate.category, selectedTone, ...keywords])),
      };

      setCurrentCopy(newCopyItem);
      setEditableText(textContent);
      setDraftVersions([]);
      setActiveOutputTab('content');
      setMobilePane('result');
      onSaveGeneratedCopy(newCopyItem);
      onShowToast('Copy Created', 'Your draft is ready to edit or export.');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to reach the server.';
      onShowToast('Generation Error', message, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTransform = async (action: TransformAction, targetLanguage?: string) => {
    if (!currentCopy) return;
    setIsTransforming(true);
    stopSpeech();

    try {
      const sourceText = isEditing ? editableText : currentCopy.content;
      const res = await fetch('/api/transform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: sourceText,
          action,
          targetTone: selectedTone,
          targetLanguage,
          avoidWords: activeBrandVoice.avoidWords || [],
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Transformation failed.');
      }

      const newText = typeof json.data?.transformedContent === 'string' ? json.data.transformedContent : '';
      const wordCnt = newText.split(/\s+/).filter(Boolean).length;

      setDraftVersions((prev) => [sourceText, ...prev].slice(0, 10));

      const updatedItem: GeneratedCopy = {
        ...currentCopy,
        content: newText,
        wordCount: wordCnt,
        characterCount: newText.length,
        estimatedReadingTime: estimateReadingTime(wordCnt),
      };

      setCurrentCopy(updatedItem);
      setEditableText(newText);
      setIsEditing(false);
      setActiveOutputTab('content');
      onSaveGeneratedCopy(updatedItem);
      onShowToast('Draft Updated', json.data?.changeSummary || 'Applied requested edit.');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to transform copy.';
      onShowToast('Transform Error', message, 'error');
    } finally {
      setIsTransforming(false);
    }
  };

  const handleUndo = () => {
    if (!currentCopy || draftVersions.length === 0) return;
    const [previousText, ...rest] = draftVersions;
    const wordCnt = previousText.split(/\s+/).filter(Boolean).length;
    const restored: GeneratedCopy = {
      ...currentCopy,
      content: previousText,
      wordCount: wordCnt,
      characterCount: previousText.length,
      estimatedReadingTime: estimateReadingTime(wordCnt),
    };
    setDraftVersions(rest);
    setCurrentCopy(restored);
    setEditableText(previousText);
    onSaveGeneratedCopy(restored);
    onShowToast('Restored Previous Version', `Saved draft reverted (${wordCnt} words).`, 'info');
  };

  const handleSaveManualEdit = () => {
    if (!currentCopy) return;
    const trimmed = editableText.trim();
    if (!trimmed) {
      onShowToast('Empty Draft', 'Draft content cannot be empty.', 'info');
      return;
    }
    if (trimmed !== currentCopy.content) {
      setDraftVersions((prev) => [currentCopy.content, ...prev].slice(0, 10));
    }
    const wordCnt = trimmed.split(/\s+/).filter(Boolean).length;
    const updated: GeneratedCopy = {
      ...currentCopy,
      content: trimmed,
      wordCount: wordCnt,
      characterCount: trimmed.length,
      estimatedReadingTime: estimateReadingTime(wordCnt),
    };
    setCurrentCopy(updated);
    onSaveGeneratedCopy(updated);
    setIsEditing(false);
    onShowToast('Changes Saved', `${wordCnt} words saved to history.`);
  };

  const handleCopyContent = () => {
    if (!currentCopy) return;
    const text = isEditing ? editableText : currentCopy.content;
    navigator.clipboard.writeText(text);
    setCopied(true);
    onShowToast('Copied', 'Text copied to your clipboard.');
    setTimeout(() => setCopied(false), 2000);
  };

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const handleToggleSpeech = () => {
    if (!currentCopy || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onShowToast('Unavailable', 'Read aloud is not supported in this browser.', 'info');
      return;
    }
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    const text = isEditing ? editableText : currentCopy.content;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.98;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    speechRef.current = utterance;
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handlePromptKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleGenerate();
    }
  };

  const liveWordCount = (isEditing ? editableText : currentCopy?.content || '')
    .split(/\s+/)
    .filter(Boolean).length;

  return (
    <div className="space-y-4 pb-16">
      {/* Mobile / Tablet Pane Toggle */}
      <div className="lg:hidden flex items-center gap-1 p-1 theme-subtle-bg rounded-xl border theme-border">
        <button
          type="button"
          onClick={() => setMobilePane('compose')}
          className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            mobilePane === 'compose' ? 'theme-btn-primary' : 'text-[var(--text-secondary)]'
          }`}
        >
          Compose Brief
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('result')}
          className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            mobilePane === 'result' ? 'theme-btn-primary' : 'text-[var(--text-secondary)]'
          }`}
        >
          Result {currentCopy ? `(${liveWordCount}w)` : ''}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Compose Column */}
        <div
          className={`lg:col-span-5 space-y-5 theme-card p-5 sm:p-7 rounded-2xl sm:rounded-3xl border theme-border ${
            mobilePane !== 'compose' ? 'hidden lg:block' : ''
          }`}
        >
          {/* Template Selector */}
          <div className="space-y-3 border-b border-[var(--border-subtle)] pb-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif-display text-xl font-bold text-[var(--text-primary)]">
                Copy Blueprint
              </h2>
              <span className="text-xs text-[var(--accent-primary)] font-medium truncate">
                {activeBrandVoice.name}
              </span>
            </div>

            <select
              value={selectedTemplate.id}
              onChange={(e) => handleTemplateChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl theme-input text-sm cursor-pointer"
              aria-label="Select template"
            >
              {COPY_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id} className="bg-[var(--bg-card-solid)]">
                  {tpl.title} — {tpl.category}
                </option>
              ))}
            </select>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              {selectedTemplate.description}
            </p>
          </div>

          {/* Prompt */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="generator-prompt" className="text-xs font-semibold text-[var(--text-primary)]">
                Creative Brief
              </label>
              <button
                type="button"
                onClick={() => setPrompt(selectedTemplate.defaultPrompt)}
                className="text-xs text-[var(--accent-primary)] hover:underline cursor-pointer"
              >
                Use Example
              </button>
            </div>
            <textarea
              id="generator-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handlePromptKeyDown}
              rows={5}
              placeholder={selectedTemplate.placeholder}
              className="w-full p-3.5 rounded-xl theme-input text-sm leading-relaxed resize-y"
            />
            <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
              <span>Press ⌘/Ctrl + Enter to generate</span>
              <span className="tabular-nums">{prompt.length} chars</span>
            </div>
          </div>

          {/* Tone Selection */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[var(--text-primary)]">
              Tone & Personality
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TONE_DETAILS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTone(t.id)}
                  className={`p-2.5 sm:p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    selectedTone === t.id
                      ? 'border-[var(--accent-primary)] bg-[var(--bg-subtle)]'
                      : 'border-[var(--border-color)] bg-transparent hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  <div className="font-semibold text-xs text-[var(--text-primary)]">{t.label}</div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">{t.badge}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Audience & Keywords */}
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="generator-audience" className="text-xs font-semibold text-[var(--text-primary)]">
                Target Audience
              </label>
              <input
                id="generator-audience"
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder="e.g. Founders, design-conscious homeowners"
                className="w-full px-3.5 py-2.5 rounded-xl theme-input text-xs sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="generator-keywords" className="text-xs font-semibold text-[var(--text-primary)]">
                Keywords to Include
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="generator-keywords"
                  type="text"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyDown={handleAddKeyword}
                  placeholder="Type keyword and press Enter"
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl theme-input text-xs sm:text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddKeyword}
                  className="p-2.5 rounded-xl theme-btn-primary shrink-0 cursor-pointer"
                  aria-label="Add keyword"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {keywords.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {keywords.map((kw) => (
                    <span
                      key={kw}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg theme-subtle-bg text-xs text-[var(--text-primary)] border theme-border"
                    >
                      {kw}
                      <button
                        type="button"
                        onClick={() => handleRemoveKeyword(kw)}
                        className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                        aria-label={`Remove ${kw}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Length & CTA Option */}
          <div className="space-y-4 pt-3 border-t border-[var(--border-subtle)]">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium text-[var(--text-primary)]">
                <span>Target Length</span>
                <span className="font-semibold text-[var(--accent-primary)] tabular-nums">
                  ~{wordCount} words
                </span>
              </div>
              <input
                type="range"
                min={80}
                max={800}
                step={40}
                value={wordCount}
                onChange={(e) => setWordCount(Number(e.target.value))}
                className="w-full accent-[var(--accent-primary)] cursor-pointer"
              />
            </div>

            <label className="flex items-center justify-between gap-3 text-xs text-[var(--text-secondary)] cursor-pointer select-none">
              <span>Include natural call to action</span>
              <input
                type="checkbox"
                checked={includeCallToAction}
                onChange={(e) => setIncludeCallToAction(e.target.checked)}
                className="w-4 h-4 accent-[var(--accent-primary)] cursor-pointer"
              />
            </label>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl theme-btn-primary text-sm font-semibold transition-all disabled:opacity-65 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Writing draft...</span>
                </>
              ) : (
                <>
                  <Feather className="w-4 h-4" />
                  <span>Generate Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Result Column */}
        <div className={`lg:col-span-7 space-y-6 ${mobilePane !== 'result' ? 'hidden lg:block' : ''}`}>
          {!currentCopy && !isGenerating ? (
            <div className="theme-card rounded-2xl sm:rounded-3xl border theme-border p-8 sm:p-12 text-center space-y-5">
              <div className="w-16 h-16 mx-auto rounded-2xl theme-subtle-bg border theme-border flex items-center justify-center">
                <Feather className="w-8 h-8 text-[var(--accent-primary)]" />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="font-serif-display text-2xl font-bold text-[var(--text-primary)]">
                  Ready When You Are
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  Complete your brief and click Generate Copy to draft tailored copy, headlines, and highlights.
                </p>
              </div>
              {selectedTemplate.exampleOutput && (
                <div className="mt-4 text-left theme-subtle-bg p-5 rounded-xl border theme-border space-y-1.5">
                  <div className="text-xs font-medium text-[var(--accent-primary)]">
                    Example · {selectedTemplate.title}
                  </div>
                  <p className="text-sm italic text-[var(--text-secondary)] leading-relaxed font-serif-display">
                    "{selectedTemplate.exampleOutput}"
                  </p>
                </div>
              )}
              <button
                type="button"
                onClick={() => setMobilePane('compose')}
                className="lg:hidden inline-flex items-center gap-2 px-5 py-2.5 rounded-xl theme-btn-primary text-xs font-medium cursor-pointer"
              >
                Go to Brief
              </button>
            </div>
          ) : (
            <div className="theme-card rounded-2xl sm:rounded-3xl border theme-border p-5 sm:p-7 space-y-5 relative">
              {(isGenerating || isTransforming) && (
                <div className="absolute inset-0 bg-[var(--bg-canvas)]/80 backdrop-blur-sm rounded-2xl sm:rounded-3xl z-20 flex flex-col items-center justify-center gap-3 p-6 text-center">
                  <Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin" />
                  <p className="font-serif-display text-lg font-semibold text-[var(--text-primary)]">
                    {isTransforming ? 'Refining your draft...' : 'Crafting your copy...'}
                  </p>
                </div>
              )}

              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span className="capitalize font-medium text-[var(--accent-primary)]">
                      {currentCopy?.tone}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{liveWordCount} words</span>
                    <span aria-hidden="true">·</span>
                    <span>{currentCopy?.estimatedReadingTime || estimateReadingTime(liveWordCount)}</span>
                  </div>
                  <h3 className="font-serif-display text-xl font-bold text-[var(--text-primary)] break-words">
                    {currentCopy?.title}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {draftVersions.length > 0 && (
                    <button
                      type="button"
                      onClick={handleUndo}
                      className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl theme-btn-secondary text-xs font-medium cursor-pointer"
                      title="Restore previous version"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>Undo</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleToggleSpeech}
                    className={`p-2 rounded-xl transition-colors cursor-pointer ${
                      isSpeaking ? 'theme-btn-primary' : 'theme-btn-secondary'
                    }`}
                    title={isSpeaking ? 'Stop reading' : 'Read aloud'}
                    aria-label={isSpeaking ? 'Stop reading' : 'Read aloud'}
                  >
                    {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => currentCopy && onToggleFavorite(currentCopy.id)}
                    className={`p-2 rounded-xl transition-colors cursor-pointer ${
                      currentCopy?.isFavorite ? 'theme-btn-primary' : 'theme-btn-secondary'
                    }`}
                    title={currentCopy?.isFavorite ? 'Remove favorite' : 'Save favorite'}
                    aria-label={currentCopy?.isFavorite ? 'Remove favorite' : 'Save favorite'}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyContent}
                    className="p-2 rounded-xl theme-btn-secondary text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    title="Copy text"
                    aria-label="Copy text"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => currentCopy && onOpenExportModal(currentCopy)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl theme-btn-primary text-xs font-medium whitespace-nowrap cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Export</span>
                  </button>
                </div>
              </div>

              {/* Output Tabs & Inline Edit Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <button
                    type="button"
                    onClick={() => setActiveOutputTab('content')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      activeOutputTab === 'content'
                        ? 'theme-btn-primary'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveOutputTab('headlines')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      activeOutputTab === 'headlines'
                        ? 'theme-btn-primary'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    Headlines ({currentCopy?.headlineVariations?.length || 0})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveOutputTab('takeaways')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      activeOutputTab === 'takeaways'
                        ? 'theme-btn-primary'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    Highlights
                  </button>
                </div>

                {activeOutputTab === 'content' && currentCopy && (
                  <button
                    type="button"
                    onClick={() => {
                      if (isEditing) {
                        handleSaveManualEdit();
                      } else {
                        setEditableText(currentCopy.content);
                        setIsEditing(true);
                      }
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg theme-btn-secondary text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isEditing ? (
                      <>
                        <Save className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                        <span>Save Changes</span>
                      </>
                    ) : (
                      <>
                        <Pencil className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                        <span>Edit Draft</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Body */}
              {activeOutputTab === 'content' &&
                (isEditing ? (
                  <div className="space-y-2">
                    <textarea
                      value={editableText}
                      onChange={(e) => setEditableText(e.target.value)}
                      rows={12}
                      className="w-full p-4 rounded-xl theme-input text-sm leading-relaxed resize-y"
                      aria-label="Edit generated copy"
                    />
                    <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                      <span className="tabular-nums">
                        {liveWordCount} words · {editableText.length} characters
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditableText(currentCopy?.content || '');
                          setIsEditing(false);
                        }}
                        className="hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="theme-subtle-bg p-4 sm:p-6 rounded-xl border theme-border text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap min-h-[220px]">
                    {currentCopy?.content}
                  </div>
                ))}

              {activeOutputTab === 'headlines' && (
                <div className="space-y-2.5 min-h-[220px]">
                  {currentCopy?.headlineVariations?.map((hl, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl theme-subtle-bg border theme-border flex items-center justify-between gap-3"
                    >
                      <span className="font-serif-display font-semibold text-sm sm:text-base text-[var(--text-primary)]">
                        {hl}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(hl);
                          onShowToast('Headline Copied', hl);
                        }}
                        className="p-2 rounded-lg theme-btn-secondary text-[var(--text-secondary)] shrink-0 cursor-pointer"
                        aria-label="Copy headline"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {activeOutputTab === 'takeaways' && (
                <div className="space-y-2.5 min-h-[220px]">
                  {currentCopy?.keyTakeaways?.map((kt, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl theme-subtle-bg border theme-border flex items-start gap-3"
                    >
                      <span className="text-xs font-semibold text-[var(--accent-primary)] tabular-nums mt-0.5">
                        0{idx + 1}.
                      </span>
                      <p className="text-sm text-[var(--text-primary)] leading-relaxed">{kt}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Editing Toolbar */}
              <div className="space-y-3 pt-4 border-t border-[var(--border-subtle)]">
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span className="font-semibold text-[var(--text-primary)]">Quick Edits</span>
                  {draftVersions.length > 0 && (
                    <span className="tabular-nums">{draftVersions.length} previous version{draftVersions.length === 1 ? '' : 's'}</span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    { action: 'rewrite' as const, label: 'Rewrite', icon: RotateCcw },
                    { action: 'expand' as const, label: 'Expand', icon: Maximize2 },
                    { action: 'shorten' as const, label: 'Shorten', icon: Minimize2 },
                    { action: 'improve_tone' as const, label: 'Match Tone', icon: Zap },
                    { action: 'grammar_fix' as const, label: 'Fix Grammar', icon: SpellCheck },
                    { action: 'hook_polish' as const, label: 'Sharpen Hook', icon: Sparkles },
                    { action: 'bulletize' as const, label: 'Bulletize', icon: List },
                    { action: 'seo_optimize' as const, label: 'SEO Format', icon: Search },
                  ].map(({ action, label, icon: Icon }) => (
                    <button
                      key={action}
                      type="button"
                      onClick={() => handleTransform(action)}
                      disabled={isTransforming}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg theme-btn-secondary text-xs font-medium whitespace-nowrap cursor-pointer disabled:opacity-60"
                    >
                      <Icon className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                      <span>{label}</span>
                    </button>
                  ))}

                  <div className="flex items-center gap-1.5 theme-subtle-bg border theme-border rounded-lg px-2.5 py-1">
                    <Globe className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                    <select
                      value={selectedLanguage}
                      onChange={(e) => setSelectedLanguage(e.target.value)}
                      className="bg-transparent text-xs text-[var(--text-primary)] font-medium focus:outline-none cursor-pointer"
                      aria-label="Target language"
                    >
                      <option value="Spanish" className="bg-[var(--bg-card-solid)]">Spanish</option>
                      <option value="French" className="bg-[var(--bg-card-solid)]">French</option>
                      <option value="German" className="bg-[var(--bg-card-solid)]">German</option>
                      <option value="Italian" className="bg-[var(--bg-card-solid)]">Italian</option>
                      <option value="Hindi" className="bg-[var(--bg-card-solid)]">Hindi</option>
                      <option value="Japanese" className="bg-[var(--bg-card-solid)]">Japanese</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleTransform('translate', selectedLanguage)}
                      disabled={isTransforming}
                      className="text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap cursor-pointer disabled:opacity-60"
                    >
                      Translate
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
