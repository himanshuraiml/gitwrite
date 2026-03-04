import type { TemplateId } from './templates';

export type ThemeId = 'dark' | 'sepia' | 'light';
export type PreviewFont = 'serif' | 'sans' | 'mono';
export type EditorFont = 'jetbrains' | 'fira' | 'inter' | 'system';
export type AiModel = 'llama-3.3-70b-versatile' | 'llama-3.1-8b-instant' | 'mixtral-8x7b-32768' | 'gemma2-9b-it';

export interface AppSettings {
    // ── AI ─────────────────────────────────────────────────────────────────
    groqKey: string;
    aiModel: AiModel;

    // ── Editor ──────────────────────────────────────────────────────────────
    editorFontSize: number;         // 12–24
    editorFontFamily: EditorFont;
    editorLineHeight: number;         // 1.2–2.0
    editorTabSize: 2 | 4;
    editorWordWrap: boolean;
    editorMinimap: boolean;
    editorLineNumbers: boolean;
    editorRelativeLines: boolean;

    // ── Appearance ──────────────────────────────────────────────────────────
    theme: ThemeId;
    previewFont: PreviewFont;
    previewFontSize: number;           // 14–22
    sidebarWidth: number;           // 200–320

    // ── Markdown formatting ─────────────────────────────────────────────────
    autoCloseBrackets: boolean;
    autoClosePairs: boolean;
    renderLineBreaks: boolean;
    smartTypography: boolean;       // -- → em-dash, '' → curly quotes

    // ── Status bar ─────────────────────────────────────────────────────────
    showWordCount: boolean;
    showCitationCount: boolean;
    showReadingTime: boolean;

    // ── Export ──────────────────────────────────────────────────────────────
    defaultTemplate: TemplateId;
    paperSize: 'a4' | 'letter';
    autoPdfOnCommit: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
    groqKey: '',
    aiModel: 'llama-3.3-70b-versatile',

    editorFontSize: 16,
    editorFontFamily: 'jetbrains',
    editorLineHeight: 1.6,
    editorTabSize: 2,
    editorWordWrap: true,
    editorMinimap: false,
    editorLineNumbers: true,
    editorRelativeLines: false,

    theme: 'dark',
    previewFont: 'serif',
    previewFontSize: 16,
    sidebarWidth: 224,

    autoCloseBrackets: true,
    autoClosePairs: true,
    renderLineBreaks: false,
    smartTypography: false,

    showWordCount: true,
    showCitationCount: true,
    showReadingTime: true,

    defaultTemplate: 'ieee',
    paperSize: 'a4',
    autoPdfOnCommit: false,
};

export const EDITOR_FONTS: Record<EditorFont, { label: string; css: string }> = {
    jetbrains: { label: 'JetBrains Mono', css: "'JetBrains Mono', monospace" },
    fira: { label: 'Fira Code', css: "'Fira Code', monospace" },
    inter: { label: 'Inter (sans)', css: "'Inter', sans-serif" },
    system: { label: 'System Mono', css: 'monospace' },
};

export const AI_MODELS: { id: AiModel; label: string; badge: string }[] = [
    { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B', badge: 'Best quality' },
    { id: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B', badge: 'Fastest' },
    { id: 'mixtral-8x7b-32768', label: 'Mixtral 8×7B', badge: '32K context' },
    { id: 'gemma2-9b-it', label: 'Gemma 2 9B', badge: 'Google' },
];

export const THEMES: { id: ThemeId; label: string; bg: string; accent: string }[] = [
    { id: 'dark', label: 'Dark', bg: '#09090b', accent: '#6366f1' },
    { id: 'sepia', label: 'Sepia', bg: '#fdf6e3', accent: '#8b4513' },
    { id: 'light', label: 'Light', bg: '#ffffff', accent: '#2563eb' },
];

export const SHORTCUTS = [
    { keys: ['Ctrl', 'S'], desc: 'Force save to localStorage' },
    { keys: ['Ctrl', 'Shift', 'S'], desc: 'Sync to GitHub now' },
    { keys: ['Ctrl', '`'], desc: 'Toggle AI sidebar' },
    { keys: ['Ctrl', 'Shift', 'P'], desc: 'Export PDF' },
    { keys: ['Alt', 'Z'], desc: 'Toggle word wrap' },
    { keys: ['Ctrl', '/'], desc: 'Toggle comment' },
    { keys: ['Ctrl', 'D'], desc: 'Duplicate line' },
];
