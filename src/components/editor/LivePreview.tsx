import React from 'react';
import ReactMarkdown, { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import { useSettingsStore } from '@/lib/settingsStore';

interface LivePreviewProps { content: string; }

const PREVIEW_FONTS: Record<string, string> = {
    serif: 'Georgia, "Times New Roman", serif',
    sans: 'Inter, system-ui, sans-serif',
    mono: "'JetBrains Mono', monospace",
};

const THEME_STYLES: Record<string, { bg: string; text: string; headingBorder: string; blockquoteBg: string }> = {
    dark: { bg: '#09090b', text: '#e5e5e5', headingBorder: '#262626', blockquoteBg: '#111111' },
    sepia: { bg: '#fdf6e3', text: '#4a3728', headingBorder: '#e4d5b7', blockquoteBg: '#f5ead1' },
    light: { bg: '#ffffff', text: '#111827', headingBorder: '#e5e7eb', blockquoteBg: '#f9fafb' },
};

export default function LivePreview({ content }: LivePreviewProps) {
    const s = useSettingsStore();
    const theme = THEME_STYLES[s.theme] ?? THEME_STYLES.dark;
    const fontFamily = PREVIEW_FONTS[s.previewFont] ?? PREVIEW_FONTS.serif;

    const components: Components = {
        h1: ({ node, ...p }) => <h1 style={{ borderColor: theme.headingBorder }} className="text-3xl font-bold mt-8 mb-4 border-b pb-2" {...p} />,
        h2: ({ node, ...p }) => <h2 style={{ borderColor: theme.headingBorder }} className="text-2xl font-semibold mt-6 mb-3 border-b pb-2" {...p} />,
        h3: ({ node, ...p }) => <h3 className="text-xl font-semibold mt-4 mb-2" {...p} />,
        p: ({ node, ...p }) => <p className="mb-4 leading-7" {...p} />,
        a: ({ node, ...p }) => <a className="text-blue-500 hover:text-blue-400 hover:underline" {...p} />,
        ul: ({ node, ...p }) => <ul className="list-disc list-outside ml-6 mb-4 space-y-1" {...p} />,
        ol: ({ node, ...p }) => <ol className="list-decimal list-outside ml-6 mb-4 space-y-1" {...p} />,
        li: ({ node, ...p }) => <li {...p} />,
        blockquote: ({ node, ...p }) => (
            <blockquote style={{ background: theme.blockquoteBg }} className="border-l-4 border-neutral-400 pl-4 py-1 mb-4 italic rounded-r-md" {...p} />
        ),
        table: ({ node, ...p }) => <div className="overflow-x-auto mb-4"><table className="w-full text-sm border-collapse" {...p} /></div>,
        th: ({ node, ...p }) => <th className="border px-3 py-1.5 font-semibold text-left bg-black/5" style={{ borderColor: theme.headingBorder }} {...p} />,
        td: ({ node, ...p }) => <td className="border px-3 py-1.5" style={{ borderColor: theme.headingBorder }} {...p} />,
        code: ({ node, className, children, ...p }: any) => {
            const inline = !className?.includes('language-');
            return inline
                ? <code className="bg-black/10 text-pink-600 rounded px-1 py-0.5 text-[0.85em] font-mono" {...p}>{children}</code>
                : <code className="block bg-black/10 rounded-lg p-4 mb-4 text-sm font-mono overflow-x-auto" {...p}>{children}</code>;
        },
    };

    return (
        <div
            className="w-full h-full overflow-y-auto custom-scrollbar scroll-smooth"
            style={{
                background: theme.bg,
                color: theme.text,
                fontFamily,
                fontSize: `${s.previewFontSize}px`,
                scrollPaddingTop: '20px'
            }}
        >
            <div className="max-w-3xl mx-auto px-6 sm:px-10 py-8">
                <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeKatex, rehypeRaw]}
                    components={components}
                >
                    {content}
                </ReactMarkdown>
            </div>
        </div>
    );
}
