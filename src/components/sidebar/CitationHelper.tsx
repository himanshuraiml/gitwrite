"use client";

import { useState } from 'react';
import { useEditorStore } from '@/lib/store';

interface DoiResult {
    title: string;
    authors: string[];
    year: string;
    journal: string;
    doi: string;
    bibtex: string;
}

async function fetchDoi(doi: string): Promise<DoiResult> {
    // Fetch BibTeX from doi.org content negotiation
    const bibtexRes = await fetch(`https://doi.org/${encodeURIComponent(doi.trim())}`, {
        headers: { Accept: 'application/x-bibtex' },
    });
    if (!bibtexRes.ok) throw new Error('DOI not found');
    const bibtex = await bibtexRes.text();

    // Also fetch JSON metadata for display
    const metaRes = await fetch(`https://doi.org/${encodeURIComponent(doi.trim())}`, {
        headers: { Accept: 'application/vnd.citationstyles.csl+json' },
    });
    const meta = metaRes.ok ? await metaRes.json() : {};

    const authors = (meta.author ?? []).map((a: any) =>
        [a.given, a.family].filter(Boolean).join(' ')
    );

    return {
        title: meta.title ?? 'Unknown title',
        authors,
        year: meta.issued?.['date-parts']?.[0]?.[0]?.toString() ?? '?',
        journal: meta['container-title'] ?? meta.publisher ?? '',
        doi: doi.trim(),
        bibtex,
    };
}

export default function CitationHelper() {
    const { content, setContent } = useEditorStore();
    const [doi, setDoi] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<DoiResult | null>(null);
    const [error, setError] = useState('');

    const lookup = async () => {
        if (!doi.trim()) return;
        setLoading(true); setError(''); setResult(null);
        try {
            setResult(await fetchDoi(doi));
        } catch (e: any) {
            setError(e.message || 'Fetch failed');
        } finally {
            setLoading(false);
        }
    };

    const insertBibTeX = () => {
        if (!result) return;
        setContent(content + '\n\n' + result.bibtex);
    };

    // Parse detected citations from content
    const detected = [...new Set((content.match(/\[@([\w\-:]+)\]/g) || []).map(m => m.slice(2, -1)))];

    return (
        <div className="space-y-3">
            <p className="text-[10px] text-neutral-500 uppercase tracking-wider font-semibold mb-2">Citations</p>

            {/* Detected citations badge list */}
            {detected.length > 0 && (
                <div className="flex flex-wrap gap-1">
                    {detected.map(key => (
                        <span key={key} className="text-[10px] bg-blue-500/10 text-blue-300 border border-blue-500/20 rounded px-1.5 py-0.5 font-mono">
                            @{key}
                        </span>
                    ))}
                </div>
            )}

            {/* DOI Lookup */}
            <div>
                <div className="flex gap-1">
                    <input
                        type="text"
                        value={doi}
                        onChange={e => setDoi(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && lookup()}
                        placeholder="10.1145/..."
                        className="flex-1 bg-neutral-800 text-xs text-white px-2 py-1.5 rounded border border-neutral-700 focus:outline-none focus:border-blue-500 placeholder:text-neutral-600"
                    />
                    <button
                        onClick={lookup}
                        disabled={loading || !doi.trim()}
                        className="px-2 py-1.5 text-xs bg-blue-600 hover:bg-blue-500 disabled:opacity-40 rounded text-white font-medium transition-colors"
                    >
                        {loading ? '…' : 'Fetch'}
                    </button>
                </div>
                {error && <p className="text-[10px] text-red-400 mt-1">{error}</p>}
            </div>

            {/* Result card */}
            {result && (
                <div className="bg-neutral-800/60 border border-neutral-700 rounded-lg p-3 text-xs space-y-1.5">
                    <p className="font-semibold text-white leading-snug line-clamp-2">{result.title}</p>
                    {result.authors.length > 0 && (
                        <p className="text-neutral-400">{result.authors.slice(0, 3).join(', ')}{result.authors.length > 3 ? ' et al.' : ''} · {result.year}</p>
                    )}
                    {result.journal && <p className="text-neutral-500 italic truncate">{result.journal}</p>}
                    <button
                        onClick={insertBibTeX}
                        className="w-full mt-1 py-1.5 rounded bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[11px] font-semibold transition-colors flex items-center justify-center gap-1.5"
                    >
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Insert BibTeX
                    </button>
                </div>
            )}
        </div>
    );
}
