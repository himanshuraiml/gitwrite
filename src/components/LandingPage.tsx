"use client";

import { signIn } from "next-auth/react";
import { motion } from "framer-motion";
import {
    Github,
    Sparkles,
    Zap,
    GitBranch,
    Users,
    FileText,
    ChevronRight,
    ArrowRight,
    Globe,
    CheckCircle2,
    Clock,
    Calendar,
    ArrowUpRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRef } from "react";

const FEATURES = [
    {
        title: "Autonomous Git",
        desc: "Every edit is semantically versioned to GitHub. Zero save buttons, zero lost work.",
        icon: GitBranch,
        color: "text-blue-400",
        bg: "bg-blue-500/10"
    },
    {
        title: "Research Intelligence",
        desc: "Literature summarizers and research gap detectors powered by AI.",
        icon: Sparkles,
        color: "text-purple-400",
        bg: "bg-purple-500/10"
    },
    {
        title: "P2P Collaboration",
        desc: "Real-time CRDT editing via WebRTC. Secure, peer-to-peer, and instant.",
        icon: Users,
        color: "text-emerald-400",
        bg: "bg-emerald-500/10"
    },
    {
        title: "Scientific Output",
        desc: "Export to IEEE, ACM, or NeurIPS templates with automated Pandoc workflows.",
        icon: FileText,
        color: "text-orange-400",
        bg: "bg-orange-500/10"
    }
];

const ROADMAP = [
    {
        period: "Q1 2026",
        title: "The Foundation",
        status: "completed",
        items: ["Markdown & LaTeX Engine", "GitHub Semantic Auto-Sync", "Groq Llama 3.3 Assistant"]
    },
    {
        period: "Q2 2026",
        title: "Collaboration Plus",
        status: "active",
        items: ["CRDT Real-time Editing", "P2P Sync via WebRTC", "DOI & BibTeX Auto-fetch"]
    },
    {
        period: "Q3 2026",
        title: "Deep Intelligence",
        status: "planned",
        items: ["Zotero/Mendeley Sync", "AI Data-to-Plot Engine", "iPad Pro Optimized App"]
    },
    {
        period: "Q4 2026",
        title: "Journal Ecosystem",
        status: "planned",
        items: ["Peer-Review Simulation", "Journal API Submissions", "Enterprise Self-Hosting"]
    }
];

export default function LandingPage() {
    const roadmapRef = useRef<HTMLDivElement>(null);

    const scrollToRoadmap = () => {
        roadmapRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen bg-[#030303] text-white overflow-x-hidden selection:bg-indigo-500/30 font-sans">
            {/* Decorative Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-blue-600/10 blur-[120px] rounded-full" />
            </div>

            {/* Nav */}
            <nav className="relative z-50 h-20 border-b border-white/5 bg-black/20 backdrop-blur-xl flex items-center justify-between px-8 md:px-20">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20 transition-transform hover:scale-110">
                        <Globe className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-bold text-lg tracking-tight">GitWrite</span>
                </div>

                <div className="hidden md:flex items-center gap-8 mr-auto ml-12">
                    <button onClick={scrollToRoadmap} className="text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors">Roadmap</button>
                    <a href="https://github.com/topics/academic-writing" target="_blank" className="text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors">Community</a>
                    <a href="https://pandoc.org" target="_blank" className="text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors flex items-center gap-1.5">
                        Docs <ArrowUpRight className="w-3 h-3" />
                    </a>
                </div>

                <button
                    onClick={() => signIn("github")}
                    className="flex items-center gap-2 px-5 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-semibold transition-all shadow-lg"
                >
                    <Github className="w-4 h-4" />
                    <span>Sign In</span>
                </button>
            </nav>

            {/* Hero Section */}
            <section className="relative z-10 pt-24 pb-20 px-6 max-w-7xl mx-auto text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[11px] font-bold uppercase tracking-widest mb-6">
                        <Sparkles className="w-3 h-3" />
                        <span>The Future of Scientific Writing</span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-8 bg-gradient-to-b from-white to-neutral-500 bg-clip-text text-transparent leading-tight">
                        The Research Workspace<br />for Modern Academics
                    </h1>

                    <p className="text-neutral-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
                        GitWrite AI combines autonomous version control, peer-to-peer collaboration, and deep literature intelligence in a stunning, distraction-free environment.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <button
                            onClick={() => signIn("github")}
                            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center justify-center gap-3 shadow-2xl shadow-indigo-600/40 transition-all hover:scale-[1.02] active:scale-95"
                        >
                            Sign Up with GitHub
                            <ArrowRight className="w-5 h-5" />
                        </button>
                        <button
                            onClick={scrollToRoadmap}
                            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 text-neutral-300 font-bold transition-all"
                        >
                            View Roadmap
                        </button>
                    </div>
                </motion.div>

                {/* Hero Image Mockup */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="mt-20 relative px-4 group"
                >
                    <div className="max-w-5xl mx-auto aspect-[16/9] glass-panel rounded-[32px] overflow-hidden shadow-[0_0_100px_rgba(79,70,229,0.1)] relative">
                        <div
                            className="absolute inset-0 bg-cover bg-center transition-transform group-hover:scale-105 duration-1000"
                            style={{ backgroundImage: 'url("/images/hero.png")' }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-transparent pointer-events-none" />

                        {/* CTA Overlay on Mockup */}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="p-8 glass-card bg-neutral-900/40 backdrop-blur-2xl border-white/10 flex flex-col items-center">
                                <Zap className="w-12 h-12 text-indigo-500 mb-4 animate-pulse" />
                                <h3 className="text-xl font-bold mb-2 text-white">Distraction Free Workspace</h3>
                                <button
                                    onClick={() => signIn("github")}
                                    className="px-6 py-2 bg-white text-black text-xs font-bold rounded-full hover:bg-neutral-200 transition-colors"
                                >
                                    Start Writing
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* Features */}
            <section className="py-24 px-6 max-w-7xl mx-auto border-t border-white/5">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {FEATURES.map((feat, i) => (
                        <motion.div
                            key={feat.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            className="p-8 glass-card hover:border-indigo-500/50 transition-all group"
                        >
                            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-6", feat.bg)}>
                                <feat.icon className={cn("w-6 h-6", feat.color)} />
                            </div>
                            <h3 className="text-lg font-bold mb-3">{feat.title}</h3>
                            <p className="text-sm text-neutral-500 leading-relaxed">{feat.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Roadmap Section */}
            <section ref={roadmapRef} className="py-24 px-6 bg-white/[0.01]">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-20">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-4">
                            Development Timeline
                        </div>
                        <h2 className="text-4xl font-bold tracking-tight">The Roadmap to 1.0</h2>
                        <p className="text-neutral-500 mt-4 max-w-xl mx-auto italic">Building the infrastructure for the next generation of academic discovery.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        {ROADMAP.map((phase, idx) => (
                            <motion.div
                                key={phase.period}
                                initial={{ opacity: 0, scale: 0.95 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                                className={cn(
                                    "p-6 rounded-3xl border transition-all relative",
                                    phase.status === 'completed' ? "bg-emerald-500/5 border-emerald-500/20 opacity-60" :
                                        phase.status === 'active' ? "bg-indigo-500/5 border-indigo-500/30 scale-105 shadow-2xl shadow-indigo-500/10 z-10" :
                                            "bg-neutral-900/40 border-white/5"
                                )}
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2 text-[10px] font-bold text-neutral-500 tracking-widest uppercase">
                                        <Calendar className="w-3 h-3" />
                                        {phase.period}
                                    </div>
                                    {phase.status === 'completed' && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                                    {phase.status === 'active' && <Clock className="w-5 h-5 text-indigo-400 animate-pulse" />}
                                </div>
                                <h3 className="text-lg font-bold mb-4">{phase.title}</h3>
                                <ul className="space-y-3">
                                    {phase.items.map(item => (
                                        <li key={item} className="flex items-center gap-2 text-xs text-neutral-400 group cursor-default">
                                            <div className={cn("w-1 h-1 rounded-full", phase.status === 'completed' ? "bg-emerald-500" : phase.status === 'active' ? "bg-indigo-400" : "bg-neutral-700")} />
                                            <span className="group-hover:text-white transition-colors">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-32 px-6">
                <div className="max-w-4xl mx-auto p-12 glass-panel rounded-[40px] text-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-indigo-600/5 -z-10" />
                    <h2 className="text-4xl md:text-5xl font-bold mb-8 tracking-tighter italic text-indigo-400">Ready to write your better paper?</h2>
                    <button
                        onClick={() => signIn("github")}
                        className="px-12 py-5 rounded-2xl bg-white text-black font-bold text-lg hover:bg-neutral-200 transition-all flex items-center gap-3 mx-auto shadow-2xl shadow-white/10"
                    >
                        Get Early Access
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-20 px-8 border-t border-white/5 bg-black">
                <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-12 mb-20 text-left">
                    <div className="col-span-2 md:col-span-1">
                        <div className="flex items-center gap-2 mb-6">
                            <Globe className="w-4 h-4 text-indigo-500" />
                            <span className="font-bold tracking-tight">GitWrite</span>
                        </div>
                        <p className="text-xs text-neutral-500 leading-relaxed max-w-[200px]">The open platform for scientific collaboration and discovery. Built for researchers, by researchers.</p>
                    </div>
                    <div>
                        <h4 className="text-[10px] font-bold text-neutral-600 uppercase tracking-widest mb-6">Product</h4>
                        <ul className="space-y-4 text-xs text-neutral-500 font-medium">
                            <li><button onClick={scrollToRoadmap} className="hover:text-white transition-colors">Roadmap</button></li>
                            <li><a href="https://github.com/topics/nextjs" target="_blank" className="hover:text-white transition-colors">Changelog</a></li>
                            <li><a href="https://pandoc.org" target="_blank" className="hover:text-white transition-colors">Documentation</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-[10px] font-bold text-neutral-600 uppercase tracking-widest mb-6">Company</h4>
                        <ul className="space-y-4 text-xs text-neutral-500 font-medium">
                            <li><a href="https://github.com" target="_blank" className="hover:text-white transition-colors">Open Source</a></li>
                            <li><a href="mailto:support@gitwrite.ai" className="hover:text-white transition-colors">Contact</a></li>
                            <li><a href="https://github.com" target="_blank" className="hover:text-white transition-colors">Twitter</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-[10px] font-bold text-neutral-600 uppercase tracking-widest mb-6">Legal</h4>
                        <ul className="space-y-4 text-xs text-neutral-500 font-medium">
                            <li><button onClick={() => alert("Privacy Policy: Your data stays on GitHub. We never store your papers.")} className="hover:text-white transition-colors">Privacy</button></li>
                            <li><button onClick={() => alert("Terms: Use GitWrite to build the future.")} className="hover:text-white transition-colors">Terms</button></li>
                        </ul>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-12 border-t border-white/5 max-w-7xl mx-auto">
                    <div className="flex items-center gap-6 text-[10px] text-neutral-600 font-bold uppercase tracking-wider">
                        <span>© 2026 GITWRITE PROJECT</span>
                        <div className="w-1 h-1 rounded-full bg-neutral-800" />
                        <span>BUILT WITH LLAMA 3.3</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <a href="https://github.com" target="_blank" className="text-neutral-500 hover:text-white transition-colors">
                            <Github className="w-5 h-5" />
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
