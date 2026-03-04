"use client";

import { useState } from 'react';
import { useEditorStore } from '@/lib/store';
import { TEMPLATES, AcademicTemplates, type TemplateId } from '@/lib/templates';

interface TemplateSelectorProps {
    selectedTemplate: TemplateId;
    onSelect: (id: TemplateId) => void;
}

export default function TemplateSelector({ selectedTemplate, onSelect }: TemplateSelectorProps) {
    const { setContent, content } = useEditorStore();
    const [confirm, setConfirm] = useState<TemplateId | null>(null);

    const applyTemplate = (id: TemplateId) => {
        if (content && content.trim().length > 50) {
            // Non-empty doc — ask for confirmation
            setConfirm(id);
        } else {
            setContent(AcademicTemplates[id]);
            onSelect(id);
        }
    };

    const confirmApply = (id: TemplateId) => {
        setContent(AcademicTemplates[id]);
        onSelect(id);
        setConfirm(null);
    };

    return (
        <div className="space-y-1.5">
            <p className="text-[10px] text-neutral-500 uppercase tracking-wider font-semibold mb-2">Templates</p>
            {TEMPLATES.map(t => (
                <button
                    key={t.id}
                    onClick={() => applyTemplate(t.id)}
                    className={`w-full text-left px-3 py-2 text-xs rounded-md transition-all flex items-start gap-2 border group
            ${selectedTemplate === t.id
                            ? 'bg-blue-900/40 border-blue-700/60 text-blue-100'
                            : 'bg-neutral-800/50 hover:bg-neutral-800 border-transparent hover:border-neutral-700 text-neutral-300'
                        }`}
                >
                    <span className="text-sm leading-none mt-0.5">{t.emoji}</span>
                    <span className="flex flex-col gap-0.5">
                        <span className="font-semibold">{t.label}</span>
                        <span className="text-[10px] text-neutral-500 group-hover:text-neutral-400">{t.description}</span>
                    </span>
                </button>
            ))}

            {/* Confirmation modal */}
            {confirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                    <div className="bg-neutral-900 border border-neutral-700 rounded-xl p-5 w-72 shadow-2xl">
                        <p className="text-sm font-semibold text-white mb-1">Replace document?</p>
                        <p className="text-xs text-neutral-400 mb-4">
                            Loading the <span className="text-white font-medium">{confirm.toUpperCase()}</span> template will replace your current content. Your draft is saved locally.
                        </p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setConfirm(null)}
                                className="flex-1 px-3 py-1.5 text-xs rounded-md bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-300 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => confirmApply(confirm)}
                                className="flex-1 px-3 py-1.5 text-xs rounded-md bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors"
                            >
                                Load Template
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
