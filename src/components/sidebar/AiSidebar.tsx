"use client";

import { useChat } from '@ai-sdk/react';
import { useEditorStore } from '@/lib/store';
import { editorRef } from '@/lib/editorRef';
import { useRef, useEffect, useState } from 'react';
import {
    Sparkles,
    Send,
    FileEdit,
    CheckCircle2,
    RefreshCcw,
    Target,
    ShieldCheck,
    Library,
    Compass,
    Download
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const QUICK_ACTIONS = [
    { id: 'grammar', label: 'Grammar', icon: ShieldCheck, prompt: 'Check the selected text for grammar, punctuation, and style errors. List each issue clearly.' },
    { id: 'rewrite', label: 'Rewrite', icon: RefreshCcw, prompt: 'Rewrite the selected text to be significantly clearer, more concise, and more formal for an academic paper.' },
    { id: 'abstract', label: 'Abstract', icon: Target, prompt: 'Compress the selected text into a concise, structured academic abstract of no more than 150 words.' },
    { id: 'critique', label: 'Critique', icon: FileEdit, prompt: 'Act as a harsh but fair ICML reviewer. Provide a critical, constructive critique of the selected text pointing out weaknesses.' },
    { id: 'lit', label: 'Lit. Summary', icon: Library, prompt: 'Read the following passage and produce a structured literature summary: list the key papers implied, their main contributions, and how they relate to each other.' },
    { id: 'gap', label: 'Gap Detector', icon: Compass, prompt: 'Act as a senior researcher. Read the following text and identify clear research gaps, open problems, and unexplored directions that future work could address. Be specific.' },
];

export default function AiSidebar() {
    const { groqKey, selectedText } = useEditorStore();
    const [lastAiResponse, setLastAiResponse] = useState('');

    const { messages, input, handleInputChange, handleSubmit, isLoading, append } = useChat({
        api: '/api/chat',
        body: { groqKey, selectedText },
        onFinish: (msg) => {
            setLastAiResponse(msg.content);
        },
    });

    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const onChatSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!groqKey) {
            alert('Please set your Groq API Key in Settings.');
            return;
        }
        handleSubmit(e);
    };

    const runQuickAction = (prompt: string) => {
        if (!groqKey) {
            alert('Please set your Groq API Key in Settings.');
            return;
        }
        if (!selectedText) {
            alert('Highlight text in the editor first.');
            return;
        }
        append({ role: 'user', content: prompt });
    };

    const injectIntoEditor = () => {
        const editor = editorRef.current;
        if (!editor || !lastAiResponse) return;

        const selection = editor.getSelection();
        if (!selection) {
            const pos = editor.getPosition();
            if (!pos) return;
            editor.executeEdits('ai-inject', [{
                range: { startLineNumber: pos.lineNumber, startColumn: pos.column, endLineNumber: pos.lineNumber, endColumn: pos.column },
                text: lastAiResponse,
            }]);
        } else {
            editor.executeEdits('ai-inject', [{ range: selection, text: lastAiResponse }]);
        }
        editor.focus();
    };

    return (
        <div className="flex flex-col h-full bg-transparent overflow-hidden">
            {/* Selected Text Context Banner */}
            <AnimatePresence>
                {selectedText && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-[11px] text-indigo-300 flex items-start gap-3 shadow-lg"
                    >
                        <FileEdit className="w-3.5 h-3.5 mt-0.5 shrink-0 text-indigo-400" />
                        <span className="leading-relaxed">
                            Working on <span className="font-bold text-indigo-200">{selectedText.length} characters</span> selected
                        </span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Quick Action Grid */}
            <div className="grid grid-cols-2 gap-2 mb-4">
                {QUICK_ACTIONS.map(action => {
                    const Icon = action.icon;
                    return (
                        <button
                            key={action.id}
                            onClick={() => runQuickAction(action.prompt)}
                            disabled={isLoading || !selectedText}
                            className={cn(
                                "flex flex-col gap-2 p-3 rounded-xl border text-left transition-all active:scale-95 disabled:opacity-30 disabled:pointer-events-none group",
                                "bg-white/[0.03] border-white/5 hover:border-indigo-500/50 hover:bg-indigo-500/10"
                            )}
                        >
                            <Icon className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
                            <span className="text-[10px] font-bold text-neutral-400 group-hover:text-white uppercase tracking-wider">{action.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* Inject-back Button */}
            <AnimatePresence>
                {lastAiResponse && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="mb-4"
                    >
                        <button
                            onClick={injectIntoEditor}
                            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold hover:bg-emerald-500/20 transition-all shadow-lg shadow-emerald-500/5"
                        >
                            <Download className="w-4 h-4" />
                            Apply Changes
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-4 text-sm mb-4">
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 text-center text-neutral-600">
                        <div className="w-12 h-12 rounded-full bg-indigo-500/5 flex items-center justify-center mb-4 border border-indigo-500/10">
                            <Sparkles className="w-6 h-6 text-indigo-500/50" />
                        </div>
                        <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-1">Writing Assistant</p>
                        <p className="text-[10px] leading-relaxed max-w-[160px]">Highlight text to enable specialized research tools</p>
                    </div>
                )}

                {messages.map(m => (
                    <div key={m.id} className={cn("flex flex-col", m.role === 'user' ? "items-end" : "items-start")}>
                        <div className={cn(
                            "max-w-[90%] p-3.5 rounded-2xl text-[13px] leading-relaxed shadow-lg",
                            m.role === 'user'
                                ? "bg-indigo-600 text-white rounded-tr-none font-medium"
                                : "bg-white/[0.04] text-neutral-200 border border-white/5 rounded-tl-none"
                        )}>
                            <div className="whitespace-pre-wrap">{m.content}</div>
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="flex gap-1 items-center px-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce" />
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.15s]" />
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.3s]" />
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Chat Input */}
            <form onSubmit={onChatSubmit} className="relative mt-auto">
                <input
                    value={input}
                    onChange={handleInputChange}
                    placeholder={selectedText ? "Ask about selection..." : "Type your message..."}
                    className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-3 px-4 pr-12 text-[13px] text-white focus:outline-none focus:border-indigo-500/50 transition-all placeholder:text-neutral-600"
                />
                <button
                    type="submit"
                    disabled={!input || isLoading}
                    className="absolute right-2 top-2 p-1.5 rounded-xl bg-indigo-600 text-white disabled:opacity-20 transition-all active:scale-90"
                >
                    <Send className="w-4 h-4" />
                </button>
            </form>
        </div>
    );
}
