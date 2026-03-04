"use client";

import MonacoEditor from '@/components/editor/MonacoEditor';
import AiSidebar from '@/components/sidebar/AiSidebar';
import HistorySidebar from '@/components/sidebar/HistorySidebar';
import LivePreview from '@/components/editor/LivePreview';
import FileTabs from '@/components/editor/FileTabs';
import ActivityBar from '@/components/sidebar/ActivityBar';
import FloatingChat from '@/components/FloatingChat';
import CitationHelper from '@/components/sidebar/CitationHelper';
import SettingsModal from '@/components/SettingsModal';
import TemplateSelector from '@/components/editor/TemplateSelector';
import RepoSelector from '@/components/sidebar/RepoSelector';
import FileExplorer from '@/components/sidebar/FileExplorer';
import TemplatesSidebar from '@/components/sidebar/TemplatesSidebar';



import FormattingToolbar from '@/components/editor/FormattingToolbar';
import { useEditorStore } from '@/lib/store';
import { useSettingsStore } from '@/lib/settingsStore';
import { triggerPdfExport } from '@/actions/pandoc';
import { setupExportWorkflow } from '@/actions/github';
import { useState, useEffect } from 'react';
import { useSession, signIn, signOut } from "next-auth/react";
import { Octokit } from "@octokit/rest";
import { useAutoCommit } from '@/hooks/useAutoCommit';
import { useOfflineSync } from '@/hooks/useOfflineSync';
import { useCollaboration } from '@/hooks/useCollaboration';
import type { TemplateId } from '@/lib/templates';
import { cn } from '@/lib/utils';
import {
    Github,
    Share2,
    Download,
    LogOut,
    ChevronRight,
    Wifi,
    WifiOff,
    Zap,
    BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function EditorWorkspace() {
    const { data: session } = useSession();
    const token = session?.accessToken as string;

    const {
        content,
        filename,
        localSavedAt,
        isSyncing,
        lastSavedAt,
        repository,
        setRepository,
        userRepositories,
        setUserRepositories,
        groqKey,
        setGroqKey,
        roomId,
        setRoomId,
        collaborators,
        isExporting,
        setIsExporting,
        latestPdfUrl,
        setLatestPdfUrl,
    } = useEditorStore();

    const [activeTab, setActiveTab] = useState<'files' | 'templates' | 'ai' | 'history' | 'search' | null>(null);
    const [showSettings, setShowSettings] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('ieee');

    const settings = useSettingsStore();

    useAutoCommit();
    const { isOnline, pendingSync } = useOfflineSync();
    useCollaboration(roomId);

    useEffect(() => {
        if (settings.groqKey && !groqKey) setGroqKey(settings.groqKey);
    }, [settings.groqKey, groqKey, setGroqKey]);

    useEffect(() => {
        if (token && userRepositories.length === 0) {
            const octokit = new Octokit({ auth: token });
            octokit.repos.listForAuthenticatedUser({ sort: 'updated', per_page: 50 })
                .then(res => {
                    const repos = res.data.map(r => r.full_name);
                    setUserRepositories(repos);
                    if (!repository && repos.length > 0) setRepository(repos[0]);
                });
        }
    }, [token, userRepositories.length, repository, setRepository, setUserRepositories]);

    const handleExport = async () => {
        if (!token || !repository) { alert('Please login and select a repository first.'); return; }
        const [owner, repo] = repository.split('/');

        setIsExporting(true);
        setLatestPdfUrl(null);

        try {
            const result = await triggerPdfExport(token, owner, repo, filename, selectedTemplate);
            if (result.success) {
                alert("Academic PDF generation started! We'll show a download button here as soon as it's ready.");

                // Poll for the file existence (checking every 10 seconds for up to 3 minutes)
                const targetPdfName = filename.replace(/\.(md|txt|tex)$/, '.pdf');
                let attempts = 0;
                const maxAttempts = 18; // 3 minutes

                // Resolve default branch first for polling
                const octokit = new Octokit({ auth: token });
                const { data: repoInfo } = await octokit.repos.get({ owner, repo });
                const pollBranch = repoInfo.default_branch;

                const pollInterval = setInterval(async () => {
                    attempts++;
                    try {
                        const { data } = await octokit.repos.getContent({
                            owner,
                            repo,
                            path: targetPdfName,
                            ref: pollBranch
                        });

                        // If we find it, it's ready!
                        if (!Array.isArray(data) && data.download_url) {
                            setLatestPdfUrl(data.download_url);
                            setIsExporting(false);
                            clearInterval(pollInterval);
                            alert(`Success! ${targetPdfName} is ready for download.`);
                        }
                    } catch (e: any) {
                        // Silent catch for 404 - this prevents the Dev Error Overlay
                    }

                    if (attempts >= maxAttempts) {
                        setIsExporting(false);
                        clearInterval(pollInterval);
                        alert("Export took too long. Please check your GitHub Actions tab manually.");
                    }
                }, 10000);

            } else {
                setIsExporting(false);
                if (result.error?.includes('Not Found')) {
                    if (confirm('The Pandoc export workflow is not set up in this repository. Would you like to set it up now?')) {
                        const setupResult = await setupExportWorkflow(token, owner, repo);
                        if (setupResult.success) {
                            alert('Export workflow has been setup! Waiting a few seconds for GitHub to index it...');
                            setTimeout(() => {
                                alert('Ready! Please try the Export again now.');
                            }, 3000);
                        } else {
                            alert(`Failed to setup workflow: ${setupResult.error}`);
                        }
                    }
                } else {
                    alert(`Export failed: ${result.error}`);
                }
            }
        } catch (e: any) {
            setIsExporting(false);
            alert(`Error: ${e.message}`);
        }
    };

    const wordCount = content.trim().split(/\s+/).filter(w => w.length > 0).length;
    const readingTime = Math.max(1, Math.ceil(wordCount / 250));

    const shareRoom = () => {
        const id = Math.random().toString(36).slice(2, 10);
        setRoomId(id);
        const url = `${window.location.origin}?room=${id}`;
        navigator.clipboard.writeText(url);
        alert('Collaboration link copied to clipboard!');
    };

    return (
        <div className="h-screen bg-[#030303] text-neutral-100 flex flex-col overflow-hidden selection:bg-indigo-500/30">
            {/* Header Bar */}
            <header className="h-14 border-b border-white/5 bg-black/40 backdrop-blur-2xl flex items-center justify-between px-6 shrink-0 relative z-30">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20">
                            <BookOpen className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-bold text-sm tracking-tight text-white/90">GitWrite</span>
                    </div>

                    <div className="h-4 w-px bg-white/10" />

                    {/* Repo Selector */}
                    {session ? (
                        <RepoSelector
                            repositories={userRepositories}
                            activeRepo={repository}
                            onSelect={setRepository}
                        />
                    ) : (
                        <button onClick={() => signIn('github')} className="text-xs text-neutral-400 hover:text-white flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-white/5 transition-all border border-transparent hover:border-white/5">
                            <Github className="w-3.5 h-3.5" /> Sign in to sync
                        </button>
                    )}
                </div>

                {/* Center - Save Status */}
                <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white/5 px-4 py-1.5 rounded-full border border-white/5">
                    <div className={cn("w-1.5 h-1.5 rounded-full",
                        isSyncing ? "bg-yellow-500 animate-pulse" :
                            !isOnline ? "bg-orange-500" :
                                lastSavedAt ? "bg-emerald-500" : "bg-neutral-600")}
                    />
                    <span className="text-[11px] font-medium text-neutral-400">
                        {isSyncing ? "Syncing..." : !isOnline ? "Offline" : lastSavedAt ? `Saved ${lastSavedAt.toLocaleTimeString()}` : "Not saved"}
                    </span>
                    <div className="h-3 w-px bg-white/10" />
                    <span className="text-[11px] text-indigo-400 font-mono hidden md:inline">{wordCount.toLocaleString()} words</span>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-3">
                    {session && (
                        <div className="flex items-center gap-1.5">
                            <button
                                onClick={roomId ? () => setRoomId(null) : shareRoom}
                                className={cn(
                                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border",
                                    roomId
                                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                        : "bg-white/5 border-white/5 text-neutral-300 hover:bg-white/10 hover:text-white"
                                )}
                            >
                                <Share2 className="w-3.5 h-3.5" />
                                {roomId ? `${collaborators} Live` : "Collaborate"}
                            </button>

                            {isExporting && (
                                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                                    <div className="w-3 h-3 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                                    Generating PDF...
                                </div>
                            )}

                            {latestPdfUrl ? (
                                <a
                                    href={latestPdfUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    download
                                    className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-600/20 transition-all animate-in zoom-in-95"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                    Download PDF
                                </a>
                            ) : (
                                !isExporting && (
                                    <button
                                        onClick={handleExport}
                                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                        Export
                                    </button>
                                )
                            )}
                        </div>
                    )}

                    {session && (
                        <button onClick={() => signOut()} className="p-2 text-neutral-500 hover:text-red-400 transition-colors" title="Log Out">
                            <LogOut className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </header>

            {/* Workspace Area */}
            <div className="flex-1 flex overflow-hidden">
                {/* Far Left Activity Bar */}
                <ActivityBar
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    onSettingsOpen={() => setShowSettings(true)}
                />

                {/* Floating Side Pane */}
                <AnimatePresence>
                    {activeTab && (
                        <motion.aside
                            initial={{ x: -280, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -280, opacity: 0 }}
                            transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                            className="w-72 border-r border-white/5 bg-neutral-900/50 backdrop-blur-3xl flex flex-col p-5 shrink-0 z-10"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xs font-bold text-neutral-500 uppercase tracking-widest">
                                    {activeTab === 'files' ? 'Explorer' :
                                        activeTab === 'templates' ? 'Templates' :
                                            activeTab === 'ai' ? 'AI Assistant' :
                                                activeTab === 'history' ? 'Version History' : 'Search'}
                                </h2>
                                <button onClick={() => setActiveTab(null)} className="text-neutral-500 hover:text-white">
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto overflow-x-hidden space-y-6">
                                {activeTab === 'ai' && <AiSidebar />}
                                {activeTab === 'history' && <HistorySidebar filename={filename} onClose={() => setActiveTab(null)} />}
                                {activeTab === 'files' && <FileExplorer />}
                                {activeTab === 'templates' && (
                                    <TemplatesSidebar
                                        selectedTemplate={selectedTemplate}
                                        onSelect={setSelectedTemplate}
                                    />
                                )}
                                {activeTab === 'search' && (
                                    <div className="text-center py-12">
                                        <BookOpen className="w-8 h-8 text-neutral-700 mx-auto mb-3" />
                                        <p className="text-xs text-neutral-500">Global search functionality<br />coming soon.</p>
                                    </div>
                                )}
                            </div>
                        </motion.aside>
                    )}
                </AnimatePresence>

                {/* Editor Main Section */}
                <section className="flex-1 flex flex-col min-w-0 bg-neutral-950">
                    <FileTabs />
                    <FormattingToolbar />

                    <div className="flex-1 flex gap-0.5 overflow-hidden p-3 pt-0">
                        {/* Monaco Container */}
                        <motion.div
                            layout
                            className="flex-1 bg-[#121212] rounded-2xl border border-white/5 shadow-inner overflow-hidden flex flex-col"
                        >
                            <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                                <div className="flex items-center gap-2">
                                    <Zap className="w-3.5 h-3.5 text-indigo-400" />
                                    <span className="text-[10px] font-bold text-neutral-500 tracking-wider">MARKO EDITOR</span>
                                </div>
                                <div className="flex gap-2">
                                    <div className="w-2 h-2 rounded-full bg-white/5" />
                                    <div className="w-2 h-2 rounded-full bg-white/5" />
                                </div>
                            </div>
                            <div className="flex-1 min-h-0">
                                <MonacoEditor />
                            </div>
                        </motion.div>

                        {/* Preview Container */}
                        <motion.div
                            layout
                            className="flex-1 bg-white dark:bg-neutral-900 rounded-2xl border border-white/5 shadow-2xl overflow-hidden flex flex-col"
                        >
                            <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between bg-black/5 dark:bg-white/[0.02]">
                                <div className="flex items-center gap-2">
                                    <Wifi className="w-3.5 h-3.5 text-indigo-400" />
                                    <span className="text-[10px] font-bold text-neutral-500 tracking-wider uppercase">Live Output</span>
                                </div>
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-bold uppercase">Synced</span>
                            </div>
                            <div className="flex-1 min-h-0 h-full overflow-hidden">
                                <LivePreview content={content} />
                            </div>
                        </motion.div>
                    </div>

                    {/* Bottom Status Hub */}
                    <footer className="h-10 border-t border-white/5 bg-black/20 flex items-center justify-between px-4 shrink-0 px-6">
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                                {isOnline ? <Wifi className="w-3.5 h-3.5 text-emerald-500" /> : <WifiOff className="w-3.5 h-3.5 text-red-500" />}
                                <span className="text-[10px] uppercase font-bold text-neutral-600">{isOnline ? 'Online' : 'Connected to cache'}</span>
                            </div>
                            <div className="h-3 w-px bg-white/5" />
                            <div className="flex items-center gap-2">
                                <Zap className="w-3.5 h-3.5 text-indigo-500" />
                                <span className="text-[10px] uppercase font-bold text-neutral-600">{settings.aiModel.split('-')[0]}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 text-[10px] font-bold text-neutral-600">
                            <span>{readingTime} MIN READ</span>
                            <div className="h-3 w-px bg-white/5" />
                            <span>LN 0, COL 0</span>
                            <div className="h-3 w-px bg-white/5" />
                            <span>UTF-8</span>
                        </div>
                    </footer>
                </section>
            </div>

            <FloatingChat />
            <AnimatePresence>
                {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
            </AnimatePresence>

            {/* Global Glass Overlay for Offline */}
            {!isOnline && pendingSync && (
                <div className="fixed bottom-14 left-20 right-4 p-3 glass-card bg-orange-500/10 border-orange-500/20 text-orange-200 text-xs flex items-center justify-between z-40">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center">
                            <WifiOff className="w-4 h-4 text-orange-400" />
                        </div>
                        <div>
                            <p className="font-bold">Offline Mode Active</p>
                            <p className="text-[10px] opacity-70">Changes are being cached. They will be pushed to {repository} automatically.</p>
                        </div>
                    </div>
                    <div className="px-3 py-1 bg-orange-500/20 rounded-full font-bold text-[10px] animate-pulse">
                        QUEUED FOR SYNC
                    </div>
                </div>
            )}
        </div>
    );
}
