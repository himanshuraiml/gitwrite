"use client";

import { useRef, useEffect, useState } from 'react';
import { useEditorStore } from '@/lib/store';
import { Plus, X, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, Reorder } from 'framer-motion';

export default function FileTabs() {
    const { files, activeFileId, setActiveFileId, addFile, removeFile, updateFile } = useEditorStore();
    const [renaming, setRenaming] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (renaming && inputRef.current) inputRef.current.focus();
    }, [renaming]);

    const handleAdd = () => {
        const id = 'file-' + Math.random().toString(36).slice(2, 9);
        addFile({ id, filename: `untitled.md`, content: '' });
    };

    const handleRename = (id: string, name: string) => {
        updateFile(id, { filename: name || 'untitled.md' });
        setRenaming(null);
    };

    return (
        <div className="flex items-center gap-1.5 px-4 h-11 border-b border-white/5 bg-neutral-950/40 backdrop-blur-md overflow-x-auto scrollbar-none shrink-0">
            <div className="flex items-center gap-1">
                {files.map((file) => {
                    const isActive = file.id === activeFileId;
                    return (
                        <motion.div
                            key={file.id}
                            layoutId={file.id}
                            onClick={() => setActiveFileId(file.id)}
                            onDoubleClick={() => setRenaming(file.id)}
                            className={cn(
                                "group relative flex items-center gap-2 px-3 h-8 rounded-lg cursor-pointer transition-all whitespace-nowrap text-[13px] border",
                                isActive
                                    ? "bg-white/10 border-white/10 text-white shadow-sm ring-1 ring-white/10"
                                    : "bg-transparent border-transparent text-neutral-500 hover:bg-white/5 hover:text-neutral-300"
                            )}
                        >
                            <FileText className={cn("w-3.5 h-3.5", isActive ? "text-indigo-400" : "text-neutral-600")} />

                            {renaming === file.id ? (
                                <input
                                    ref={inputRef}
                                    defaultValue={file.filename}
                                    onBlur={(e) => handleRename(file.id, e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleRename(file.id, e.currentTarget.value);
                                        if (e.key === 'Escape') setRenaming(null);
                                    }}
                                    className="bg-transparent border-none focus:outline-none text-white w-24 px-0"
                                />
                            ) : (
                                <span className="font-medium">{file.filename}</span>
                            )}

                            {files.length > 1 && (
                                <button
                                    onClick={(e) => { e.stopPropagation(); removeFile(file.id); }}
                                    className={cn(
                                        "hover:bg-white/10 rounded-md p-0.5 transition-opacity",
                                        isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                                    )}
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            )}

                            {isActive && (
                                <motion.div
                                    layoutId="active-tab-glow"
                                    className="absolute inset-0 rounded-lg bg-indigo-500/10 -z-10 blur-sm"
                                />
                            )}
                        </motion.div>
                    );
                })}
            </div>

            <button
                onClick={handleAdd}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-neutral-500 hover:text-white hover:bg-white/10 transition-colors"
                title="New Document"
            >
                <Plus className="w-4 h-4" />
            </button>
        </div>
    );
}
