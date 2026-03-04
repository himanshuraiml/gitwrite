"use client";

import { useEffect, useRef } from 'react';
import { useEditorStore } from '@/lib/store';
import { editorRef } from '@/lib/editorRef';

// Lazily import yjs and y-webrtc (client-only, heavy modules)
let Y: typeof import('yjs') | null = null;
let WebrtcProvider: any = null;

async function loadYjs() {
    if (!Y) Y = await import('yjs');
    if (!WebrtcProvider) WebrtcProvider = (await import('y-webrtc')).WebrtcProvider;
}

/**
 * useCollaboration — P2P real-time CRDT collaboration via Yjs + WebRTC.
 * Call with a roomId to join; pass null to disconnect.
 */
export function useCollaboration(roomId: string | null) {
    const { setCollaborators, setContent } = useEditorStore();
    const docRef = useRef<any>(null);
    const provRef = useRef<any>(null);
    const ytextRef = useRef<any>(null);
    const applyingRef = useRef(false);

    useEffect(() => {
        if (!roomId) return;

        let isMounted = true;

        (async () => {
            await loadYjs();
            if (!isMounted || !Y || !WebrtcProvider) return;

            const doc = new Y.Doc();
            const provider = new WebrtcProvider(roomId, doc, { signaling: ['wss://y.yjs.dev'] });
            const ytext = doc.getText('monoco-content');

            docRef.current = doc;
            provRef.current = provider;
            ytextRef.current = ytext;

            // ── Track peer count ────────────────────────────────────────────
            provider.awareness.on('change', () => {
                setCollaborators(provider.awareness.getStates().size);
            });

            // ── Yjs → Monaco ────────────────────────────────────────────────
            ytext.observe(() => {
                if (applyingRef.current) return;
                const newVal = ytext.toString();
                const editor = editorRef.current;
                if (editor && editor.getValue() !== newVal) {
                    applyingRef.current = true;
                    editor.setValue(newVal);
                    setContent(newVal);
                    applyingRef.current = false;
                }
            });

            // ── Monaco → Yjs ────────────────────────────────────────────────
            const editor = editorRef.current;
            if (editor) {
                editor.onDidChangeContent((e) => {
                    if (applyingRef.current) return;
                    applyingRef.current = true;
                    Y!.transact(doc, () => {
                        for (const change of e.changes) {
                            ytext.delete(change.rangeOffset, change.rangeLength);
                            ytext.insert(change.rangeOffset, change.text);
                        }
                    });
                    applyingRef.current = false;
                });
            }
        })();

        return () => {
            isMounted = false;
            provRef.current?.destroy();
            docRef.current?.destroy();
            setCollaborators(0);
        };
    }, [roomId, setCollaborators, setContent]);
}
