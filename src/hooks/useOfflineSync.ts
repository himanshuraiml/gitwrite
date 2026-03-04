"use client";

import { useEffect, useRef, useState } from 'react';
import { useEditorStore } from '@/lib/store';
import { commitAndPushFile } from '@/actions/github';
import { useSession } from 'next-auth/react';

const QUEUE_KEY = 'gitwrite_offline_queue';

interface QueuedCommit {
    token: string;
    owner: string;
    repo: string;
    filename: string;
    content: string;
    message: string;
    queuedAt: number;
}

function loadQueue(): QueuedCommit[] {
    try {
        return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    } catch { return []; }
}

function saveQueue(queue: QueuedCommit[]) {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

/**
 * useOfflineSync — Monitors network connectivity.
 * - Sets isOnline state globally
 * - When reconnecting, drains any queued GitHub commits
 */
export function useOfflineSync() {
    const [isOnline, setIsOnline] = useState(true);
    const [pendingSync, setPendingSync] = useState(false);
    const { data: session } = useSession();
    const { repository, filename, content, setIsSyncing, setLastSavedAt } = useEditorStore();
    const token = session?.accessToken as string | undefined;
    const flushingRef = useRef(false);

    // ─── Flush the persisted queue on reconnect ──────────────────────────────
    const flushQueue = async () => {
        if (flushingRef.current) return;
        const queue = loadQueue();
        if (!queue.length) return;

        flushingRef.current = true;
        setIsSyncing(true);
        setPendingSync(false);

        const remaining: QueuedCommit[] = [];
        for (const job of queue) {
            const [owner, repo] = job.repo.includes('/')
                ? job.repo.split('/')
                : [job.owner, job.repo];
            try {
                const result = await commitAndPushFile(job.token, owner, repo, job.filename, job.content, job.message);
                if (!result.success) remaining.push(job);
                else setLastSavedAt(new Date());
            } catch {
                remaining.push(job);
            }
        }

        saveQueue(remaining);
        setIsSyncing(false);
        flushingRef.current = false;
    };

    // ─── Queue a commit for when connectivity is restored ────────────────────
    const queueCommit = (job: QueuedCommit) => {
        const queue = loadQueue();
        // Deduplicate by filename — keep only the latest
        const filtered = queue.filter(q => q.filename !== job.filename);
        saveQueue([...filtered, job]);
        setPendingSync(true);
    };

    // ─── Network event listeners ─────────────────────────────────────────────
    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            flushQueue();
        };
        const handleOffline = () => setIsOnline(false);

        setIsOnline(navigator.onLine);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ─── If we come back online while logged in, flush immediately ───────────
    useEffect(() => {
        if (isOnline && token && loadQueue().length > 0) {
            flushQueue();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOnline, token]);

    return { isOnline, pendingSync, queueCommit };
}
