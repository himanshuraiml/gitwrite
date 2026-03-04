"use client";

import { useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useEditorStore } from '@/lib/store';
import { commitAndPushFile } from '@/actions/github';

const DRAFT_KEY = 'gitwrite_draft';

/** Extracts the nearest Markdown section heading for a semantic commit message. */
function getSemanticMessage(content: string, filename: string): string {
    const headingMatch = content.match(/^#{1,3}\s+(.+)$/m);
    if (headingMatch) {
        return `feat: update ${headingMatch[1].trim().slice(0, 50)}`;
    }
    return `docs: update ${filename}`;
}

/**
 * useAutoCommit — Two-tier save strategy:
 *  Tier 1 (2s debounce)  → persist to localStorage immediately
 *  Tier 2 (60s debounce) → commit to GitHub when connected & logged in
 */
export function useAutoCommit() {
    const { data: session } = useSession();
    const token = session?.accessToken as string | undefined;

    const {
        content,
        filename,
        repository,
        setLocalSavedAt,
        setIsSyncing,
        setLastSavedAt,
    } = useEditorStore();

    const localTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const githubTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // ─── On mount: hydrate from localStorage ──────────────────────────────────
    useEffect(() => {
        try {
            const raw = localStorage.getItem(DRAFT_KEY);
            if (raw) {
                const { content: savedContent, filename: savedFilename } = JSON.parse(raw);
                // Only restore if the editor is still at the default blank content
                const store = useEditorStore.getState();
                if (!store.content) {
                    store.setContent(savedContent ?? '');
                    if (savedFilename) store.setFilename(savedFilename);
                }
            }
        } catch {
            // Ignore parse errors
        }
    }, []);

    // ─── On content change: two-tier debounce ─────────────────────────────────
    useEffect(() => {
        if (!content) return;

        // Tier 1: save to localStorage after 2 seconds
        if (localTimerRef.current) clearTimeout(localTimerRef.current);
        localTimerRef.current = setTimeout(() => {
            try {
                localStorage.setItem(DRAFT_KEY, JSON.stringify({ content, filename }));
                setLocalSavedAt(new Date());
            } catch {
                // Quota exceeded — silently ignore
            }
        }, 2000);

        // Tier 2: push to GitHub after 60 seconds (only when logged-in + repo selected)
        if (githubTimerRef.current) clearTimeout(githubTimerRef.current);
        if (token && repository) {
            githubTimerRef.current = setTimeout(async () => {
                const [owner, repo] = repository.split('/');
                if (!owner || !repo) return;

                setIsSyncing(true);
                try {
                    const message = getSemanticMessage(content, filename);
                    const result = await commitAndPushFile(token, owner, repo, filename, content, message);
                    if (result.success) {
                        setLastSavedAt(new Date());
                    }
                } catch {
                    // Silent — user is notified via status badge remaining in "Saving..." state
                } finally {
                    setIsSyncing(false);
                }
            }, 60_000);
        }

        return () => {
            if (localTimerRef.current) clearTimeout(localTimerRef.current);
            if (githubTimerRef.current) clearTimeout(githubTimerRef.current);
        };
    }, [content, filename, token, repository, setLocalSavedAt, setIsSyncing, setLastSavedAt]);
}
