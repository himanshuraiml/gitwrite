"use client";

import React from 'react';
import { Files, Sparkles, History, Search, Settings, HelpCircle, Layout } from 'lucide-react';
import { cn } from '@/lib/utils';

type SidebarTab = 'files' | 'templates' | 'ai' | 'history' | 'search';

interface ActivityBarProps {
    activeTab: SidebarTab | null;
    setActiveTab: (tab: SidebarTab | null) => void;
    onSettingsOpen: () => void;
}

export default function ActivityBar({ activeTab, setActiveTab, onSettingsOpen }: ActivityBarProps) {
    const items = [
        { id: 'files', icon: Files, label: 'Documents' },
        { id: 'templates', icon: Layout, label: 'Templates' },
        { id: 'ai', icon: Sparkles, label: 'Assistant' },
        { id: 'history', icon: History, label: 'Timeline' },
        { id: 'search', icon: Search, label: 'Search' },
    ];

    return (
        <aside className="w-16 border-r border-white/5 bg-black/20 backdrop-blur-md flex flex-col items-center py-6 shrink-0 z-20">
            <div className="flex-1 flex flex-col gap-4">
                {items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(isActive ? null : item.id as SidebarTab)}
                            className={cn(
                                "w-10 h-10 rounded-xl flex items-center justify-center transition-all group relative",
                                isActive
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                                    : "text-neutral-500 hover:text-white hover:bg-white/5"
                            )}
                            title={item.label}
                        >
                            <Icon className={cn("w-5 h-5", isActive ? "scale-110" : "group-hover:scale-110")} />
                            {isActive && (
                                <div className="absolute left-0 top-2 bottom-2 w-1 bg-indigo-500 rounded-r-full" />
                            )}

                            {/* Tooltip style label on hover - delayed */}
                            <div className="absolute left-14 px-2 py-1 bg-neutral-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 shadow-xl border border-white/10">
                                {item.label}
                            </div>
                        </button>
                    );
                })}
            </div>

            <div className="flex flex-col gap-4">
                <button
                    onClick={onSettingsOpen}
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-neutral-500 hover:text-white hover:bg-white/5 transition-all group relative"
                    title="Settings"
                >
                    <Settings className="w-5 h-5 group-hover:rotate-45 transition-transform" />
                </button>
                <button className="w-10 h-10 rounded-xl flex items-center justify-center text-neutral-500 hover:text-white hover:bg-white/5 transition-all">
                    <HelpCircle className="w-5 h-5" />
                </button>
            </div>
        </aside>
    );
}
