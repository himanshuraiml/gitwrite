"use client";

import Editor, { useMonaco, OnMount } from '@monaco-editor/react';
import { useEditorStore } from '@/lib/store';
import { useSettingsStore } from '@/lib/settingsStore';
import { EDITOR_FONTS } from '@/lib/settings';
import { editorRef } from '@/lib/editorRef';

export default function MonacoEditor() {
    const monaco = useMonaco();
    const { content, setContent, setSelectedText } = useEditorStore();
    const s = useSettingsStore();

    const monacoTheme = s.theme === 'light' ? 'vs' : 'vs-dark';

    // ─── Custom Markdown + LaTeX syntax highlighting ─────────────────────────
    if (monaco) {
        if (!monaco.languages.getLanguages().find(l => l.id === 'md-latex')) {
            monaco.languages.register({ id: 'md-latex' });
            monaco.languages.setMonarchTokensProvider('md-latex', {
                tokenizer: {
                    root: [
                        [/^\s*#+.*/, 'keyword'],
                        [/\$\$.*?\$\$/, 'string'],
                        [/\$.*?\$/, 'string'],
                        [/\*\*.*\*\*/, 'bold'],
                        [/\*.*?\*/, 'italic'],
                        [/`.*?`/, 'variable'],
                        [/```[\s\S]*?```/, 'variable'],
                        [/\[.*?\]\(.*?\)/, 'link'],
                    ],
                },
            });
        }
    }

    const handleMount: OnMount = (editor) => {
        (editorRef as React.MutableRefObject<typeof editor>).current = editor;

        editor.onDidChangeCursorSelection(() => {
            const selection = editor.getSelection();
            if (!selection || selection.isEmpty()) { setSelectedText(''); return; }
            const model = editor.getModel();
            if (model) setSelectedText(model.getValueInRange(selection));
        });
    };

    return (
        <div className="w-full h-full overflow-hidden">
            <Editor
                height="100%"
                defaultLanguage="md-latex"
                value={content}
                theme={monacoTheme}
                onChange={v => { if (v !== undefined) setContent(v); }}
                onMount={handleMount}
                options={{
                    wordWrap: s.editorWordWrap ? 'on' : 'off',
                    minimap: { enabled: s.editorMinimap },
                    lineNumbers: s.editorRelativeLines ? 'relative' : (s.editorLineNumbers ? 'on' : 'off'),
                    fontSize: s.editorFontSize,
                    lineHeight: s.editorLineHeight * s.editorFontSize,
                    fontFamily: EDITOR_FONTS[s.editorFontFamily].css,
                    tabSize: s.editorTabSize,
                    autoClosingBrackets: s.autoCloseBrackets ? 'always' : 'never',
                    autoClosingQuotes: s.autoClosePairs ? 'always' : 'never',
                    padding: { top: 16, bottom: 16 },
                    scrollBeyondLastLine: false,
                }}
            />
        </div>
    );
}
