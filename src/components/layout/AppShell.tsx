"use client";

import { useAppStore } from "@/lib/state/app-store";
import ApiKeyModal from "./ApiKeyModal";
import Link from "next/link";

const MODEL_SHORT_NAMES: Record<string, string> = {
  "claude-sonnet-4-20250514": "Sonnet 4",
  "claude-haiku-4-5-20251001": "Haiku 4.5",
  "claude-opus-4-7": "Opus 4.7",
};

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { apiKey, modelName, setApiKeyModalOpen } = useAppStore();

  const shortName =
    MODEL_SHORT_NAMES[modelName] ||
    (modelName.length > 16 ? modelName.slice(0, 14) + "…" : modelName);

  return (
    <div className="min-h-screen flex flex-col bg-gray-950">
      <header className="sticky top-0 z-40 border-b border-gray-800 bg-gray-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-lg font-bold text-gray-100">
              中文小说创作助手
            </Link>
            <nav className="hidden sm:flex items-center gap-4">
              <Link
                href="/"
                className="text-sm text-gray-400 hover:text-gray-200"
              >
                首页
              </Link>
            </nav>
          </div>
          <button
            onClick={() => setApiKeyModalOpen(true)}
            className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-gray-400 hover:text-gray-200 hover:bg-gray-800"
          >
            <span
              className={`inline-block h-2 w-2 rounded-full ${apiKey ? "bg-green-500" : "bg-red-500"}`}
            />
            <span>{shortName}</span>
            <span className="text-gray-600">|</span>
            <span>设置</span>
          </button>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <ApiKeyModal />
    </div>
  );
}
