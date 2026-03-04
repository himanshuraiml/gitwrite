"use client";

import { useState, useRef, useEffect } from 'react';
import { useEditorStore } from '@/lib/store';

interface Message { role: 'user' | 'assistant'; content: string; }

export default function FloatingChat() {
    const { groqKey } = useEditorStore();
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);
    const endRef = useRef<HTMLDivElement>(null);

    useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    const ask = async () => {
        const text = input.trim();
        if (!text || !groqKey || loading) return;

        const newMessages: Message[] = [...messages, { role: 'user', content: text }];
        setMessages(newMessages);
        setInput('');
        setLoading(true);

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    groqKey,
                    messages: newMessages.map(m => ({ role: m.role, content: m.content })),
                }),
            });

            const reader = res.body?.getReader();
            const decoder = new TextDecoder();
            let reply = '';

            setMessages([...newMessages, { role: 'assistant', content: '' }]);

            while (reader) {
                const { done, value } = await reader.read();
                if (done) break;
                const chunk = decoder.decode(value, { stream: true });
                // AI SDK data stream format: lines starting with "0:" contain text
                chunk.split('\n').forEach(line => {
                    if (line.startsWith('0:')) {
                        try { reply += JSON.parse(line.slice(2)); } catch { }
                    }
                });
                setMessages(prev => {
                    const updated = [...prev];
                    updated[updated.length - 1] = { role: 'assistant', content: reply };
                    return updated;
                });
            }
        } catch (e: any) {
            setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${e.message}` }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Bubble button */}
            <button
                onClick={() => setOpen(o => !o)}
                className="fixed bottom-5 right-5 z-50 w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 shadow-xl shadow-purple-500/30 hover:shadow-purple-500/50 flex items-center justify-center text-white transition-all hover:scale-110 active:scale-95"
                title="Quick AI Chat"
            >
                {open ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                )}
                {messages.length > 0 && !open && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-blue-500 text-[9px] font-bold flex items-center justify-center">
                        {messages.filter(m => m.role === 'assistant').length}
                    </span>
                )}
            </button>

            {/* Popup */}
            {open && (
                <div className="fixed bottom-20 right-5 z-50 w-80 h-[420px] bg-neutral-900 border border-neutral-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
                    {/* Header */}
                    <div className="flex items-center gap-2 px-4 py-3 border-b border-neutral-800 bg-neutral-900/80 backdrop-blur">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center">
                            <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-xs font-semibold">Quick AI Chat</p>
                            <p className="text-[10px] text-neutral-500">Ask formatting or writing questions</p>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-2">
                        {messages.length === 0 && (
                            <div className="h-full flex flex-col items-center justify-center text-center space-y-2 text-neutral-600">
                                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                                <p className="text-xs">Ask me anything about LaTeX, Markdown, formatting, citations…</p>
                            </div>
                        )}
                        {messages.map((m, i) => (
                            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] text-xs px-3 py-2 rounded-xl leading-relaxed whitespace-pre-wrap ${m.role === 'user'
                                        ? 'bg-blue-600 text-white rounded-br-sm'
                                        : 'bg-neutral-800 text-neutral-200 border border-neutral-700 rounded-bl-sm'
                                    }`}>
                                    {m.content || <span className="opacity-40">…</span>}
                                </div>
                            </div>
                        ))}
                        <div ref={endRef} />
                    </div>

                    {/* Input */}
                    <div className="p-2.5 border-t border-neutral-800">
                        {!groqKey && (
                            <p className="text-[10px] text-orange-400 text-center mb-1.5">Set your Groq API key in the header first</p>
                        )}
                        <div className="flex gap-2">
                            <input
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && ask()}
                                placeholder={groqKey ? 'How do I write an equation in LaTeX?' : 'API key required…'}
                                disabled={!groqKey || loading}
                                className="flex-1 bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-purple-500 disabled:opacity-50 placeholder:text-neutral-600"
                            />
                            <button
                                onClick={ask}
                                disabled={!input.trim() || !groqKey || loading}
                                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-white transition-colors"
                            >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
