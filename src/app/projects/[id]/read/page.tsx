"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getProject, getChapters } from "@/lib/db/projects";
import type { Project, Chapter } from "@/types/project";

export default function ReadPage() {
  const params = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [currentChapter, setCurrentChapter] = useState(0);
  const [fontSize, setFontSize] = useState(18);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = params.id as string;
    Promise.all([getProject(id), getChapters(id)]).then(([p, cs]) => {
      if (p) {
        setProject(p);
        const sorted = cs
          .filter((c) => c.status === "completed")
          .sort((a, b) => a.chapterNumber - b.chapterNumber);
        setChapters(sorted);
      }
      setLoading(false);
    });
  }, [params.id]);

  if (loading) return <div className="mx-auto max-w-3xl px-4 py-8 text-gray-500">加载中...</div>;
  if (!project) return <div className="mx-auto max-w-3xl px-4 py-8 text-gray-400">项目不存在</div>;

  const ch = chapters[currentChapter];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-100">《{project.title}》</h1>
          <p className="text-sm text-gray-500 mt-1">
            共 {chapters.length} 章
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <button
              onClick={() => setFontSize((s) => Math.max(14, s - 2))}
              className="rounded bg-gray-800 px-2 py-1 hover:bg-gray-700"
            >
              A-
            </button>
            <span>{fontSize}px</span>
            <button
              onClick={() => setFontSize((s) => Math.min(28, s + 2))}
              className="rounded bg-gray-800 px-2 py-1 hover:bg-gray-700"
            >
              A+
            </button>
          </div>
          <Link
            href={`/projects/${project.id}`}
            className="rounded-lg border border-gray-700 px-3 py-1.5 text-sm text-gray-400 hover:text-gray-200"
          >
            返回
          </Link>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Chapter nav */}
        <div className="hidden lg:block w-48 shrink-0">
          <div className="sticky top-8 space-y-1 max-h-[80vh] overflow-y-auto">
            {chapters.map((c, i) => (
              <button
                key={c.id}
                onClick={() => setCurrentChapter(i)}
                className={`w-full text-left px-3 py-1.5 rounded text-sm truncate transition-colors ${
                  i === currentChapter
                    ? "bg-blue-600/20 text-blue-300"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                第{c.chapterNumber}章 {c.title}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {ch ? (
            <>
              {/* Mobile chapter nav */}
              <div className="lg:hidden flex gap-2 mb-4 overflow-x-auto pb-2">
                <button
                  onClick={() => setCurrentChapter((i) => Math.max(0, i - 1))}
                  disabled={currentChapter === 0}
                  className="shrink-0 rounded bg-gray-800 px-3 py-1 text-sm text-gray-300 disabled:opacity-30"
                >
                  上一章
                </button>
                <span className="shrink-0 text-sm text-gray-500 py-1">
                  {currentChapter + 1} / {chapters.length}
                </span>
                <button
                  onClick={() =>
                    setCurrentChapter((i) =>
                      Math.min(chapters.length - 1, i + 1)
                    )
                  }
                  disabled={currentChapter === chapters.length - 1}
                  className="shrink-0 rounded bg-gray-800 px-3 py-1 text-sm text-gray-300 disabled:opacity-30"
                >
                  下一章
                </button>
              </div>

              <article
                className="novel-reader"
                style={{ fontSize: `${fontSize}px` }}
              >
                <h2 className="text-lg font-bold text-gray-100 mb-6">
                  第{ch.chapterNumber}章 {ch.title}
                </h2>
                <div className="text-gray-300 leading-[1.8] whitespace-pre-wrap">
                  {ch.content}
                </div>
              </article>

              {/* Bottom nav */}
              <div className="flex justify-between mt-8 pt-4 border-t border-gray-800">
                <button
                  onClick={() => setCurrentChapter((i) => Math.max(0, i - 1))}
                  disabled={currentChapter === 0}
                  className="text-sm text-blue-400 hover:text-blue-300 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  ← 上一章
                </button>
                <button
                  onClick={() =>
                    setCurrentChapter((i) =>
                      Math.min(chapters.length - 1, i + 1)
                    )
                  }
                  disabled={currentChapter === chapters.length - 1}
                  className="text-sm text-blue-400 hover:text-blue-300 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  下一章 →
                </button>
              </div>
            </>
          ) : (
            <div className="text-gray-500 text-center py-12">
              暂无可阅读的章节
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
