"use client";

import { useState } from 'react';
import { useSettingsStore } from '@/lib/settingsStore';
import { useEditorStore } from '@/lib/store';
import {
    EDITOR_FONTS, AI_MODELS, THEMES, SHORTCUTS,
    type ThemeId, type EditorFont, type AiModel, type PreviewFont,
} from '@/lib/settings';
import { TEMPLATES, type TemplateId } from '@/lib/templates';

type Tab = 'ai' | 'editor' | 'appearance' | 'markdown' | 'export' | 'shortcuts';

const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: 'ai', label: 'AI & Models', icon: '🤖' },
    { id: 'editor', label: 'Editor', icon: '✏️' },
    { id: 'appearance', label: 'Appearance', icon: '🎨' },
    { id: 'markdown', label: 'Formatting', icon: '📝' },
    { id: 'export', label: 'Export', icon: '📤' },
    { id: 'shortcuts', label: 'Shortcuts', icon: '⌨️' },
];

interface SettingsModalProps { onClose: () => void; }

// ── Shared UI atoms ────────────────────────────────────────────────────────

function SectionTitle({ children }: { children: React.ReactNode }) {
    return <h3 className="text-[11px] font-bold text-neutral-400 uppercase tracking-[0.08em] mb-3 mt-5 first:mt-0">{children}</h3>;
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <button
            onClick={() => onChange(!checked)}
            className={`relative w-9 h-5 rounded-full transition-colors ${checked ? 'bg-blue-600' : 'bg-neutral-700'}`}
        >
            <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-4' : 'translate-x-0.5'}`} />
        </button>
    );
}

function SettingRow({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between py-2.5 border-b border-neutral-800/60 last:border-0">
            <div>
                <p className="text-sm text-neutral-200">{label}</p>
                {hint && <p className="text-[11px] text-neutral-500 mt-0.5">{hint}</p>}
            </div>
            <div className="ml-4 shrink-0">{children}</div>
        </div>
    );
}

function SliderRow({ label, hint, min, max, step = 1, value, onChange, format }:
    { label: string; hint?: string; min: number; max: number; step?: number; value: number; onChange: (v: number) => void; format?: (v: number) => string }) {
    return (
        <div className="py-2.5 border-b border-neutral-800/60 last:border-0">
            <div className="flex justify-between items-center mb-1.5">
                <p className="text-sm text-neutral-200">{label}</p>
                <span className="text-xs font-mono text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded">
                    {format ? format(value) : value}
                </span>
            </div>
            {hint && <p className="text-[11px] text-neutral-500 mb-1.5">{hint}</p>}
            <input
                type="range" min={min} max={max} step={step} value={value}
                onChange={e => onChange(Number(e.target.value))}
                className="w-full h-1.5 appearance-none rounded-full bg-neutral-700 accent-blue-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-neutral-600 mt-0.5">
                <span>{format ? format(min) : min}</span>
                <span>{format ? format(max) : max}</span>
            </div>
        </div>
    );
}

// ── Tab content panels ─────────────────────────────────────────────────────

function AiTab() {
    const s = useSettingsStore();
    const store = useEditorStore();
    const [show, setShow] = useState(false);

    // Keep editor store groqKey in sync
    const handleKeyChange = (v: string) => {
        s.update('groqKey', v);
        store.setGroqKey(v);
    };

    return (
        <div>
            <SectionTitle>Groq API Key</SectionTitle>
            <div className="relative mb-1">
                <input
                    type={show ? 'text' : 'password'}
                    value={s.groqKey}
                    onChange={e => handleKeyChange(e.target.value)}
                    placeholder="gsk_…"
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-500 pr-20 placeholder:text-neutral-600"
                />
                <button
                    onClick={() => setShow(o => !o)}
                    className="absolute right-2 top-2 text-[11px] text-neutral-400 hover:text-white px-1.5 py-0.5 rounded hover:bg-neutral-700 transition-colors"
                >
                    {show ? 'Hide' : 'Show'}
                </button>
            </div>
            <p className="text-[11px] text-neutral-500 mt-1 mb-4">
                Get your key at{' '}
                <a href="https://console.groq.com" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                    console.groq.com
                </a>. Stored locally only.
            </p>

            <SectionTitle>AI Model</SectionTitle>
            <div className="space-y-2">
                {AI_MODELS.map(m => (
                    <button
                        key={m.id}
                        onClick={() => s.update('aiModel', m.id as AiModel)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-all ${s.aiModel === m.id
                                ? 'border-blue-500 bg-blue-500/10 text-white'
                                : 'border-neutral-700 bg-neutral-800/50 text-neutral-300 hover:border-neutral-600 hover:bg-neutral-800'
                            }`}
                    >
                        <span className="text-sm font-medium">{m.label}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${s.aiModel === m.id ? 'bg-blue-500/20 text-blue-300' : 'bg-neutral-700 text-neutral-400'
                            }`}>{m.badge}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

function EditorTab() {
    const s = useSettingsStore();
    return (
        <div>
            <SectionTitle>Font</SectionTitle>
            <div className="grid grid-cols-2 gap-2 mb-1">
                {(Object.entries(EDITOR_FONTS) as [EditorFont, { label: string; css: string }][]).map(([id, f]) => (
                    <button
                        key={id}
                        onClick={() => s.update('editorFontFamily', id)}
                        className={`px-3 py-2 rounded-lg border text-left text-xs transition-all ${s.editorFontFamily === id
                                ? 'border-blue-500 bg-blue-500/10 text-white'
                                : 'border-neutral-700 bg-neutral-800/50 text-neutral-400 hover:border-neutral-600'
                            }`}
                        style={{ fontFamily: f.css }}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            <SliderRow label="Font Size" min={12} max={24} value={s.editorFontSize} onChange={v => s.update('editorFontSize', v)} format={v => `${v}px`} />
            <SliderRow label="Line Height" min={1.2} max={2.0} step={0.1} value={s.editorLineHeight} onChange={v => s.update('editorLineHeight', v)} format={v => v.toFixed(1)} />

            <SectionTitle>Behaviour</SectionTitle>
            <SettingRow label="Word Wrap" hint="Wrap long lines within the viewport">
                <Toggle checked={s.editorWordWrap} onChange={v => s.update('editorWordWrap', v)} />
            </SettingRow>
            <SettingRow label="Line Numbers">
                <Toggle checked={s.editorLineNumbers} onChange={v => s.update('editorLineNumbers', v)} />
            </SettingRow>
            <SettingRow label="Relative Line Numbers" hint="Vim-style relative gutter">
                <Toggle checked={s.editorRelativeLines} onChange={v => s.update('editorRelativeLines', v)} />
            </SettingRow>
            <SettingRow label="Minimap">
                <Toggle checked={s.editorMinimap} onChange={v => s.update('editorMinimap', v)} />
            </SettingRow>
            <SettingRow label="Tab Size">
                <div className="flex gap-1.5">
                    {([2, 4] as const).map(n => (
                        <button
                            key={n}
                            onClick={() => s.update('editorTabSize', n)}
                            className={`w-8 h-7 rounded text-xs font-mono font-semibold border transition-all ${s.editorTabSize === n
                                    ? 'bg-blue-600 border-blue-500 text-white'
                                    : 'bg-neutral-800 border-neutral-700 text-neutral-400 hover:border-neutral-600'
                                }`}
                        >
                            {n}
                        </button>
                    ))}
                </div>
            </SettingRow>
            <SettingRow label="Auto-close Brackets">
                <Toggle checked={s.autoCloseBrackets} onChange={v => s.update('autoCloseBrackets', v)} />
            </SettingRow>
        </div>
    );
}

function AppearanceTab() {
    const s = useSettingsStore();
    return (
        <div>
            <SectionTitle>Theme</SectionTitle>
            <div className="grid grid-cols-3 gap-3 mb-2">
                {THEMES.map(t => (
                    <button
                        key={t.id}
                        onClick={() => s.update('theme', t.id as ThemeId)}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${s.theme === t.id
                                ? 'border-blue-500 bg-blue-500/10'
                                : 'border-neutral-700 bg-neutral-800/50 hover:border-neutral-600'
                            }`}
                    >
                        {/* Theme swatch */}
                        <div
                            className="w-full h-10 rounded-md border border-neutral-600 flex items-center justify-center"
                            style={{ background: t.bg }}
                        >
                            <div className="w-4 h-1 rounded-full" style={{ background: t.accent }} />
                        </div>
                        <span className={`text-xs font-medium ${s.theme === t.id ? 'text-blue-300' : 'text-neutral-400'}`}>
                            {t.label}
                        </span>
                    </button>
                ))}
            </div>

            <SectionTitle>Preview Font</SectionTitle>
            <div className="grid grid-cols-3 gap-2">
                {(['serif', 'sans', 'mono'] as PreviewFont[]).map(f => (
                    <button
                        key={f}
                        onClick={() => s.update('previewFont', f)}
                        className={`px-3 py-2 rounded-lg border text-xs transition-all capitalize ${s.previewFont === f
                                ? 'border-blue-500 bg-blue-500/10 text-white'
                                : 'border-neutral-700 bg-neutral-800/50 text-neutral-400 hover:border-neutral-600'
                            }`}
                        style={{ fontFamily: f === 'serif' ? 'Georgia, serif' : f === 'sans' ? 'Inter, sans-serif' : 'monospace' }}
                    >
                        {f}
                    </button>
                ))}
            </div>

            <SliderRow label="Preview Font Size" min={14} max={22} value={s.previewFontSize} onChange={v => s.update('previewFontSize', v)} format={v => `${v}px`} />

            <SectionTitle>Status Bar</SectionTitle>
            <SettingRow label="Show Word Count">
                <Toggle checked={s.showWordCount} onChange={v => s.update('showWordCount', v)} />
            </SettingRow>
            <SettingRow label="Show Citation Count">
                <Toggle checked={s.showCitationCount} onChange={v => s.update('showCitationCount', v)} />
            </SettingRow>
            <SettingRow label="Show Reading Time" hint="Estimated at 250 wpm">
                <Toggle checked={s.showReadingTime} onChange={v => s.update('showReadingTime', v)} />
            </SettingRow>
        </div>
    );
}

function FormattingTab() {
    const s = useSettingsStore();
    return (
        <div>
            <SectionTitle>Markdown Behaviour</SectionTitle>
            <SettingRow label="Render Line Breaks" hint="Treat single newlines as <br> (GitHub-style)">
                <Toggle checked={s.renderLineBreaks} onChange={v => s.update('renderLineBreaks', v)} />
            </SettingRow>
            <SettingRow label="Smart Typography" hint='Convert -- to em-dash, "" to curly quotes'>
                <Toggle checked={s.smartTypography} onChange={v => s.update('smartTypography', v)} />
            </SettingRow>
            <SettingRow label="Auto-close Brackets" hint="Type ( to get ()">
                <Toggle checked={s.autoClosePairs} onChange={v => s.update('autoClosePairs', v)} />
            </SettingRow>

            <SectionTitle>LaTeX Tips</SectionTitle>
            <div className="bg-neutral-800/50 rounded-lg border border-neutral-700 divide-y divide-neutral-700/50 text-xs">
                {[
                    ['Inline math', '$E = mc^2$'],
                    ['Display math', '$$\\int_0^\\infty$$'],
                    ['Fraction', '$\\frac{a}{b}$'],
                    ['Greek letters', '$\\alpha, \\beta, \\gamma$'],
                    ['Citation', '[@author2024]'],
                    ['Bold', '**text**'],
                    ['Italic', '*text*'],
                ].map(([label, example]) => (
                    <div key={label} className="flex items-center justify-between px-3 py-2">
                        <span className="text-neutral-400">{label}</span>
                        <code className="bg-neutral-900 px-2 py-0.5 rounded text-green-400 font-mono text-[11px]">{example}</code>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ExportTab() {
    const s = useSettingsStore();
    return (
        <div>
            <SectionTitle>Default Template</SectionTitle>
            <div className="grid grid-cols-2 gap-2 mb-2">
                {TEMPLATES.map(t => (
                    <button
                        key={t.id}
                        onClick={() => s.update('defaultTemplate', t.id as TemplateId)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-left text-xs transition-all ${s.defaultTemplate === t.id
                                ? 'border-blue-500 bg-blue-500/10 text-white'
                                : 'border-neutral-700 bg-neutral-800/50 text-neutral-400 hover:border-neutral-600'
                            }`}
                    >
                        <span className="text-base">{t.emoji}</span>
                        <div>
                            <p className="font-semibold">{t.label}</p>
                            <p className="text-[10px] text-neutral-500">{t.description}</p>
                        </div>
                    </button>
                ))}
            </div>

            <SectionTitle>Paper Size</SectionTitle>
            <div className="flex gap-3">
                {(['a4', 'letter'] as const).map(p => (
                    <button
                        key={p}
                        onClick={() => s.update('paperSize', p)}
                        className={`flex-1 py-2 rounded-lg border text-sm font-medium uppercase transition-all ${s.paperSize === p
                                ? 'border-blue-500 bg-blue-500/10 text-white'
                                : 'border-neutral-700 bg-neutral-800/50 text-neutral-400 hover:border-neutral-600'
                            }`}
                    >
                        {p === 'a4' ? 'A4 (210×297mm)' : 'Letter (8.5×11")'}
                    </button>
                ))}
            </div>

            <SectionTitle>Automation</SectionTitle>
            <SettingRow label="Auto-export PDF on GitHub sync" hint="Triggers GitHub Action whenever a commit is made">
                <Toggle checked={s.autoPdfOnCommit} onChange={v => s.update('autoPdfOnCommit', v)} />
            </SettingRow>
        </div>
    );
}

function ShortcutsTab() {
    return (
        <div>
            <SectionTitle>Keyboard Shortcuts</SectionTitle>
            <div className="space-y-1">
                {SHORTCUTS.map(({ keys, desc }) => (
                    <div key={desc} className="flex items-center justify-between py-2 border-b border-neutral-800/60 last:border-0">
                        <span className="text-sm text-neutral-300">{desc}</span>
                        <div className="flex items-center gap-1">
                            {keys.map((k, i) => (
                                <span key={i} className="px-2 py-0.5 text-[11px] font-mono font-medium bg-neutral-800 border border-neutral-700 rounded text-neutral-300 shadow-sm">
                                    {k}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <SectionTitle>Editor Commands (Monaco)</SectionTitle>
            <p className="text-xs text-neutral-500">
                Press <span className="font-mono text-neutral-400">F1</span> inside the editor to open the Command Palette with all available Monaco commands.
            </p>
        </div>
    );
}

// ── Main Modal ─────────────────────────────────────────────────────────────

export default function SettingsModal({ onClose }: SettingsModalProps) {
    const [activeTab, setActiveTab] = useState<Tab>('ai');
    const s = useSettingsStore();

    const tabContent: Record<Tab, React.ReactNode> = {
        ai: <AiTab />,
        editor: <EditorTab />,
        appearance: <AppearanceTab />,
        markdown: <FormattingTab />,
        export: <ExportTab />,
        shortcuts: <ShortcutsTab />,
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
            onClick={e => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div className="bg-neutral-900 border border-neutral-700 rounded-2xl shadow-2xl w-full max-w-2xl mx-4 flex overflow-hidden max-h-[85vh]">
                {/* Sidebar */}
                <nav className="w-44 bg-neutral-950/60 border-r border-neutral-800 flex flex-col py-4 shrink-0">
                    <div className="px-4 mb-4">
                        <p className="text-sm font-semibold text-white">Settings</p>
                        <p className="text-[10px] text-neutral-500 mt-0.5">GitWrite AI</p>
                    </div>
                    <div className="flex-1 space-y-0.5 px-2">
                        {TABS.map(t => (
                            <button
                                key={t.id}
                                onClick={() => setActiveTab(t.id)}
                                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all text-left ${activeTab === t.id
                                        ? 'bg-blue-600/20 text-white border border-blue-600/30'
                                        : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
                                    }`}
                            >
                                <span className="text-base leading-none">{t.icon}</span>
                                <span>{t.label}</span>
                            </button>
                        ))}
                    </div>

                    {/* Reset */}
                    <div className="px-2 pt-2 border-t border-neutral-800 mt-2">
                        <button
                            onClick={() => { if (confirm('Reset all settings to defaults?')) s.reset(); }}
                            className="w-full px-3 py-1.5 text-xs text-neutral-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors text-left"
                        >
                            ↺ Reset to defaults
                        </button>
                    </div>
                </nav>

                {/* Content */}
                <div className="flex-1 flex flex-col min-w-0">
                    {/* Content header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 shrink-0">
                        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                            <span>{TABS.find(t => t.id === activeTab)?.icon}</span>
                            <span>{TABS.find(t => t.id === activeTab)?.label}</span>
                        </h2>
                        <button
                            onClick={onClose}
                            className="w-7 h-7 flex items-center justify-center rounded-md text-neutral-500 hover:text-white hover:bg-neutral-800 transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Scrollable content */}
                    <div className="flex-1 overflow-y-auto px-6 py-5">
                        {tabContent[activeTab]}
                    </div>
                </div>
            </div>
        </div>
    );
}
