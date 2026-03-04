"use client";

import TemplateSelector from '@/components/editor/TemplateSelector';
import CitationHelper from '@/components/sidebar/CitationHelper';
import { Layout, Sparkles, BookOpen } from 'lucide-react';
import type { TemplateId } from '@/lib/templates';

interface TemplatesSidebarProps {
    selectedTemplate: TemplateId;
    onSelect: (id: TemplateId) => void;
}

export default function TemplatesSidebar({ selectedTemplate, onSelect }: TemplatesSidebarProps) {
    return (
        <div className="flex flex-col h-full space-y-6 overflow-y-auto custom-scrollbar pr-1 -mr-1">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/10 shrink-0">
                <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    <h3 className="text-xs font-bold text-white">Smart Templates</h3>
                </div>
                <p className="text-[10px] text-neutral-500 leading-relaxed">
                    Select a high-performance academic structure to jumpstart your research paper. Each template is Pandoc-ready.
                </p>
            </div>

            <TemplateSelector selectedTemplate={selectedTemplate} onSelect={onSelect} />

            <div className="pt-4 border-t border-white/5">
                <div className="flex items-center gap-2 mb-4 px-1">
                    <BookOpen className="w-4 h-4 text-indigo-500" />
                    <h3 className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Research Assistant</h3>
                </div>
                <CitationHelper />
            </div>
        </div>
    );
}
