"use client";

import { useState, useRef, useEffect } from 'react';
import { Github, ChevronDown, Check, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface RepoSelectorProps {
    repositories: string[];
    activeRepo: string;
    onSelect: (repo: string) => void;
}

export default function RepoSelector({ repositories, activeRepo, onSelect }: RepoSelectorProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredRepos = repositories.filter(repo =>
        repo.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="relative" ref={containerRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-white/5 transition-all group border border-transparent hover:border-white/5"
            >
                <Github className="w-4 h-4 text-neutral-500 group-hover:text-indigo-400 transition-colors" />
                <span className="text-xs font-semibold text-neutral-400 group-hover:text-white truncate max-w-[180px]">
                    {activeRepo || "Select Repository"}
                </span>
                <ChevronDown className={cn("w-3.5 h-3.5 text-neutral-600 transition-transform duration-200", isOpen && "rotate-180")} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        className="absolute left-0 mt-2 w-72 bg-neutral-900 border border-white/10 rounded-xl shadow-2xl z-[100] overflow-hidden"
                    >
                        {/* Search Box */}
                        <div className="p-2 border-b border-white/5 bg-white/[0.02]">
                            <div className="relative">
                                <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-neutral-600" />
                                <input
                                    type="text"
                                    placeholder="Search repositories..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full bg-black/20 border border-white/5 rounded-lg py-1.5 pl-8 pr-3 text-[11px] text-white focus:outline-none focus:border-indigo-500/50 transition-all font-medium"
                                    autoFocus
                                />
                            </div>
                        </div>

                        {/* List */}
                        <div className="max-h-[320px] overflow-y-auto p-1 custom-scrollbar">
                            {filteredRepos.length > 0 ? (
                                filteredRepos.map((repo) => (
                                    <button
                                        key={repo}
                                        onClick={() => {
                                            onSelect(repo);
                                            setIsOpen(false);
                                        }}
                                        className={cn(
                                            "w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-all group mb-0.5",
                                            activeRepo === repo
                                                ? "bg-indigo-600/10 text-white"
                                                : "text-neutral-500 hover:bg-white/5 hover:text-neutral-200"
                                        )}
                                    >
                                        <span className="text-[11px] font-medium truncate">{repo}</span>
                                        {activeRepo === repo && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                                    </button>
                                ))
                            ) : (
                                <div className="py-8 text-center text-neutral-600 text-[10px] font-bold uppercase tracking-widest">
                                    No repositories found
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
