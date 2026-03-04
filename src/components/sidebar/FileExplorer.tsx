"use client";

import { useEffect, useState } from 'react';
import { useEditorStore } from '@/lib/store';
import { getRepoFiles, getFileContent } from '@/actions/github';
import { useSession } from 'next-auth/react';
import { FileText, Plus, RefreshCw, FileCode, Search, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export default function FileExplorer() {
    const { data: session } = useSession();
    const token = session?.accessToken as string;
    const {
        repository,
        repoFiles,
        setRepoFiles,
        addFile,
        setActiveFileId,
        files: openFiles
    } = useEditorStore();

    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');

    const fetchFiles = async () => {
        if (!token || !repository) return;
        setLoading(true);
        const [owner, repo] = repository.split('/');
        const res = await getRepoFiles(token, owner, repo);
        if (res.success && res.files) {
            setRepoFiles(res.files);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchFiles();
    }, [repository, token]);

    const handleOpenFile = async (filename: string) => {
        // Check if already open
        const alreadyOpen = openFiles.find(f => f.filename === filename);
        if (alreadyOpen) {
            setActiveFileId(alreadyOpen.id);
            return;
        }

        // Fetch content if not open
        if (!token || !repository) return;
        const [owner, repo] = repository.split('/');
        setLoading(true);
        const res = await getFileContent(token, owner, repo, filename);
        if (res.success && res.content !== undefined) {
            const newId = `file-${Date.now()}`;
            addFile({
                id: newId,
                filename,
                content: res.content
            });
            setActiveFileId(newId);
        }
        setLoading(false);
    };

    const filteredFiles = repoFiles.filter(f => f.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="flex flex-col h-full bg-transparent">
            {/* Header / Actions */}
            <div className="flex items-center justify-between mb-4 px-1">
                <div className="relative flex-1 mr-2">
                    <Search className="absolute left-2 top-2 w-3 h-3 text-neutral-500" />
                    <input
                        type="text"
                        placeholder="Filter..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-white/5 border border-white/5 rounded-lg py-1.5 pl-7 pr-2 text-[10px] text-white focus:outline-none focus:border-indigo-500/50"
                    />
                </div>
                <button
                    onClick={fetchFiles}
                    disabled={loading}
                    className="p-1.5 rounded-lg hover:bg-white/5 text-neutral-500 hover:text-white transition-colors disabled:opacity-50"
                >
                    <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
                </button>
                <button className="p-1.5 rounded-lg hover:bg-white/5 text-neutral-500 hover:text-indigo-400 transition-colors">
                    <Plus className="w-3.5 h-3.5" />
                </button>
            </div>

            {/* File List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 -mr-1">
                {!repository ? (
                    <div className="py-20 text-center px-4">
                        <FileText className="w-8 h-8 text-neutral-800 mx-auto mb-3" />
                        <p className="text-[10px] font-bold text-neutral-600 uppercase tracking-widest">Connect to GitHub</p>
                    </div>
                ) : loading && repoFiles.length === 0 ? (
                    <div className="space-y-2">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-8 w-full bg-white/5 rounded-lg animate-pulse" />
                        ))}
                    </div>
                ) : filteredFiles.length === 0 ? (
                    <div className="py-20 text-center">
                        <p className="text-[10px] text-neutral-600 font-bold uppercase tracking-widest">No Documents Found</p>
                    </div>
                ) : (
                    <div className="space-y-0.5">
                        {filteredFiles.map((filename) => {
                            const isOpen = openFiles.some(f => f.filename === filename);
                            return (
                                <button
                                    key={filename}
                                    onClick={() => handleOpenFile(filename)}
                                    className={cn(
                                        "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all border border-transparent group",
                                        isOpen
                                            ? "bg-indigo-600/10 text-indigo-300 border-indigo-500/10"
                                            : "text-neutral-400 hover:bg-white/5 hover:text-white"
                                    )}
                                >
                                    {filename.endsWith('.md') ? (
                                        <FileText className={cn("w-3.5 h-3.5", isOpen ? "text-indigo-400" : "text-neutral-600")} />
                                    ) : (
                                        <FileCode className="w-3.5 h-3.5 text-neutral-600" />
                                    )}
                                    <span className="text-[11px] font-medium truncate flex-1">{filename}</span>
                                    <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-40 transition-opacity" />
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Open Tabs Hint */}
            <div className="mt-6 pt-4 border-t border-white/5">
                <p className="text-[9px] font-bold text-neutral-600 uppercase tracking-widest mb-3 px-1">Open Editors</p>
                <div className="space-y-0.5">
                    {openFiles.map(f => (
                        <div key={f.id} className="flex items-center gap-2 px-3 py-1.5 text-[10px] text-neutral-500">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500/40" />
                            {f.filename}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
