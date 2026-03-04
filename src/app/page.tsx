"use client";

import { useSession } from "next-auth/react";
import LandingPage from "@/components/LandingPage";
import EditorWorkspace from "@/components/EditorWorkspace";

export default function Home() {
  const { data: session, status } = useSession();

  // Show a clean dark loading state while checking session
  if (status === "loading") {
    return (
      <div className="h-screen w-screen bg-[#030303] flex flex-col items-center justify-center gap-4">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 animate-pulse shadow-lg shadow-indigo-600/20" />
        <span className="text-[10px] font-bold text-neutral-600 uppercase tracking-[0.2em] animate-pulse">Initializing Workspace</span>
      </div>
    );
  }

  if (session) {
    return <EditorWorkspace />;
  }

  return <LandingPage />;
}
