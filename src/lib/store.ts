import { create } from 'zustand';

export interface EditorFile {
    id: string;
    filename: string;
    content: string;
}

interface EditorState {
    // Multi-file context
    files: EditorFile[];
    activeFileId: string;
    setActiveFileId: (id: string) => void;
    addFile: (file: EditorFile) => void;
    removeFile: (id: string) => void;
    updateFile: (id: string, patch: Partial<EditorFile>) => void;

    // Active file convenience accessors (derived from files + activeFileId)
    content: string;
    setContent: (content: string) => void;
    filename: string;
    setFilename: (filename: string) => void;

    // Save Status
    localSavedAt: Date | null;
    setLocalSavedAt: (date: Date) => void;
    isSyncing: boolean;
    setIsSyncing: (isSyncing: boolean) => void;
    saveStatus: 'saved' | 'saving' | 'error';
    setSaveStatus: (status: 'saved' | 'saving' | 'error') => void;

    // New Export tracking
    isExporting: boolean;
    setIsExporting: (val: boolean) => void;
    latestPdfUrl: string | null;
    setLatestPdfUrl: (url: string | null) => void;

    // Settings Context
    repository: string;
    setRepository: (repo: string) => void;
    userRepositories: any[];
    setUserRepositories: (repos: any[]) => void;

    // AI Context
    groqKey: string;
    setGroqKey: (key: string) => void;

    // Inline AI selection
    selectedText: string;
    setSelectedText: (text: string) => void;

    // Repository Files (The file tree)
    repoFiles: string[];
    setRepoFiles: (files: string[]) => void;

    // Collaboration
    roomId: string | null;
    setRoomId: (id: string | null) => void;
    collaborators: number;
    setCollaborators: (n: number) => void;
}

const DEFAULT_FILE: EditorFile = { id: 'file-1', filename: 'draft.md', content: '' };

export const useEditorStore = create<EditorState>((set, get) => ({
    // ── Multi-file ─────────────────────────────────────────────────────────
    files: [DEFAULT_FILE],
    activeFileId: 'file-1',

    setActiveFileId: (id) => {
        const file = get().files.find(f => f.id === id);
        set({
            activeFileId: id,
            content: file?.content ?? '',
            filename: file?.filename ?? 'draft.md',
        });
    },

    addFile: (file) => set(s => ({
        files: [...s.files, file],
        activeFileId: file.id,
        content: file.content,
        filename: file.filename,
    })),

    removeFile: (id) => set(s => {
        const remaining = s.files.filter(f => f.id !== id);
        const newActiveId = s.activeFileId === id
            ? (remaining[0]?.id ?? '')
            : s.activeFileId;
        const newActive = remaining.find(f => f.id === newActiveId);
        return {
            files: remaining,
            activeFileId: newActiveId,
            content: newActive?.content ?? '',
            filename: newActive?.filename ?? 'draft.md',
        };
    }),

    updateFile: (id, patch) => set(s => {
        const newFiles = s.files.map(f => f.id === id ? { ...f, ...patch } : f);
        const isActive = id === s.activeFileId;
        return {
            files: newFiles,
            ...(isActive && patch.content !== undefined ? { content: patch.content } : {}),
            ...(isActive && patch.filename !== undefined ? { filename: patch.filename } : {}),
        };
    }),

    // ── Active-file convenience accessors (stay in sync with files[]) ──────
    content: '',
    setContent: (content) => {
        const { activeFileId } = get();
        set(s => ({
            content,
            files: s.files.map(f => f.id === activeFileId ? { ...f, content } : f),
        }));
    },

    filename: 'draft.md',
    setFilename: (filename) => {
        const { activeFileId } = get();
        set(s => ({
            filename,
            files: s.files.map(f => f.id === activeFileId ? { ...f, filename } : f),
        }));
    },

    // ── Save Status ─────────────────────────────────────────────────────────
    localSavedAt: null,
    setLocalSavedAt: (date) => set({ localSavedAt: date }),
    isSyncing: false,
    setIsSyncing: (isSyncing) => set({ isSyncing }),
    lastSavedAt: null,
    setLastSavedAt: (date) => set({ lastSavedAt: date }),

    // ── Settings ────────────────────────────────────────────────────────────
    repository: '',
    setRepository: (repo) => set({ repository: repo }),
    userRepositories: [],
    setUserRepositories: (repos) => set({ userRepositories: repos }),

    // ── AI ──────────────────────────────────────────────────────────────────
    groqKey: '',
    setGroqKey: (key) => set({ groqKey: key }),

    selectedText: '',
    setSelectedText: (text) => set({ selectedText: text }),

    repoFiles: [],
    setRepoFiles: (files) => set({ repoFiles: files }),

    isExporting: false,
    setIsExporting: (val) => set({ isExporting: val }),
    latestPdfUrl: null,
    setLatestPdfUrl: (url) => set({ latestPdfUrl: url }),

    // ── Collaboration ───────────────────────────────────────────────────────
    roomId: null,
    setRoomId: (id) => set({ roomId: id }),
    collaborators: 0,
    setCollaborators: (n) => set({ collaborators: n }),
}));

