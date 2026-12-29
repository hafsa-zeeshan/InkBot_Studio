import React, { useState, useEffect } from 'react';
import { GeneratedCopy } from '../types';
import { X, Copy, Download, Printer, Check, FileText } from 'lucide-react';

interface ExportModalProps {
  copy: GeneratedCopy | null;
  onClose: () => void;
  onShowToast: (title: string, description?: string, type?: 'success' | 'error' | 'info') => void;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const ExportModal: React.FC<ExportModalProps> = ({ copy, onClose, onShowToast }) => {
  const [copied, setCopied] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<'txt' | 'md' | 'html'>('md');

  useEffect(() => {
    if (!copy) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [copy, onClose]);

  if (!copy) return null;

  const getFormattedContent = () => {
    if (selectedFormat === 'md') {
      const takeaways =
        copy.keyTakeaways && copy.keyTakeaways.length > 0
          ? `\n\n## Key Highlights\n${copy.keyTakeaways.map((k) => `- ${k}`).join('\n')}`
          : '';
      return `# ${copy.title}\n\n*Tone: ${copy.tone} · ${copy.wordCount} words*\n\n${copy.content}${takeaways}`;
    }
    if (selectedFormat === 'html') {
      const safeTitle = escapeHtml(copy.title);
      const safeTone = escapeHtml(copy.tone);
      const safeContent = escapeHtml(copy.content);
      return `<article style="font-family: Georgia, serif; color: #1E293B; max-width: 720px; margin: 0 auto; padding: 24px;">
  <h1 style="font-size: 26px; margin-bottom: 8px;">${safeTitle}</h1>
  <p style="font-style: italic; color: #64748B; margin-top: 0;">Tone: ${safeTone} · ${copy.wordCount} words</p>
  <hr style="border: 0; border-top: 1px solid #E2E8F0; margin: 20px 0;" />
  <div style="font-size: 16px; line-height: 1.7; white-space: pre-wrap;">${safeContent}</div>
</article>`;
    }
    return `${copy.title}\n${'='.repeat(40)}\nTone: ${copy.tone}\nCreated: ${new Date(
      copy.createdAt
    ).toLocaleDateString()}\n\n${copy.content}`;
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(getFormattedContent());
    setCopied(true);
    onShowToast('Copied', `Copied formatted .${selectedFormat} content.`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const text = getFormattedContent();
    const mimeTypes = {
      txt: 'text/plain;charset=utf-8',
      md: 'text/markdown;charset=utf-8',
      html: 'text/html;charset=utf-8',
    };
    const blob = new Blob([text], { type: mimeTypes[selectedFormat] });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${copy.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'inkbot-draft'}.${selectedFormat}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onShowToast('Downloaded', `Saved as .${selectedFormat} file.`);
  };

  const handlePrint = () => {
    // Print safely using a hidden iframe rather than window.open (works cleanly inside embedded frames)
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      onShowToast('Print Unavailable', 'Try downloading as HTML or Markdown instead.', 'info');
      return;
    }
    doc.open();
    doc.write(`<!doctype html>
<html>
  <head>
    <title>${escapeHtml(copy.title)}</title>
    <style>
      body { font-family: Georgia, serif; padding: 48px; color: #0F172A; max-width: 740px; margin: 0 auto; }
      h1 { font-size: 28px; margin: 0 0 8px; }
      .meta { font-family: system-ui, sans-serif; font-size: 13px; color: #475569; border-bottom: 1px solid #CBD5E1; padding-bottom: 12px; margin-bottom: 24px; }
      .content { font-family: system-ui, sans-serif; font-size: 15px; line-height: 1.75; white-space: pre-wrap; }
    </style>
  </head>
  <body>
    <h1>${escapeHtml(copy.title)}</h1>
    <div class="meta">Tone: ${escapeHtml(copy.tone)} · ${copy.wordCount} words · ${new Date(copy.createdAt).toLocaleDateString()}</div>
    <div class="content">${escapeHtml(copy.content)}</div>
  </body>
</html>`);
    doc.close();
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => {
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }
    }, 1000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="theme-card border theme-border rounded-2xl sm:rounded-3xl shadow-2xl max-w-2xl w-full p-5 sm:p-8 space-y-5 relative max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl theme-subtle-bg border theme-border flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-[var(--accent-primary)]" />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif-display text-xl font-bold text-[var(--text-primary)] truncate">
                Export Draft
              </h3>
              <p className="text-xs text-[var(--text-muted)]">Choose a publishing format</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer shrink-0"
            aria-label="Close export modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text-muted)] mr-1">Format:</span>
          {(['md', 'txt', 'html'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setSelectedFormat(fmt)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
                selectedFormat === fmt ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              .{fmt}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto theme-subtle-bg p-4 rounded-xl border theme-border font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed min-h-[160px] max-h-64">
          {getFormattedContent()}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl theme-btn-secondary text-xs font-medium cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Print</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyText}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl theme-btn-secondary text-xs font-medium cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-[var(--accent-primary)]" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl theme-btn-primary text-xs font-medium cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download .{selectedFormat}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
