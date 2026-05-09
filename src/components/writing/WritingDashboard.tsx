"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { streamClaude, callClaude } from "@/lib/claude/client";
import { buildWritingPrompt, buildPolishPrompt, buildSummaryPrompt } from "@/lib/claude/prompts";
import { getProject, updateProject, getChapters, saveChapter } from "@/lib/db/projects";
import { useWritingStore } from "@/lib/state/writing-store";
import { checkChapterWordCount } from "@/lib/utils/wordcount";
import StatusBadge from "@/components/ui/StatusBadge";
import WordCountBadge from "@/components/ui/WordCountBadge";
import StreamingIndicator from "@/components/ui/StreamingIndicator";
import type { Project, Chapter } from "@/types/project";

interface Props {
  project: Project;
}

export default function WritingDashboard({ project: initialProject }: Props) {
  const [project, setProject] = useState(initialProject);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [isWriting, setIsWriting] = useState(false);
  const [viewMode, setViewMode] = useState<"writing" | "outline" | "characters">("writing");
  const abortRef = useRef(false);

  const store = useWritingStore();

  const loadChapters = useCallback(async () => {
    const chs = await getChapters(project.id);
    setChapters(chs);
    const completed = chs.filter((c) => c.status === "completed").length;
    store.setTotalCount(project.writingPlan.totalChapters);
    return { chapters: chs, completedCount: completed };
  }, [project.id, project.writingPlan.totalChapters]);

  useEffect(() => {
    loadChapters().then(() => {});
  }, [loadChapters]);

  const getNextPendingChapter = useCallback(
    (chs: Chapter[]) => {
      const plan = project.writingPlan;
      const written = new Set(chs.map((c) => c.chapterNumber));
      for (const planCh of plan.chapters) {
        if (!written.has(planCh.chapterNumber)) return planCh;
        const existing = chs.find((c) => c.chapterNumber === planCh.chapterNumber);
        if (existing && existing.status === "failed") return planCh;
      }
      return null;
    },
    [project.writingPlan]
  );

  const writeSingleChapter = useCallback(
    async (planChapter: NonNullable<ReturnType<typeof getNextPendingChapter>>) => {
      const chapterId = `${project.id}-ch-${planChapter.chapterNumber}`;
      store.startChapter(planChapter.chapterNumber);

      const chapter: Chapter = {
        id: chapterId,
        projectId: project.id,
        chapterNumber: planChapter.chapterNumber,
        title: planChapter.title,
        content: "",
        status: "in_progress",
        wordCount: null,
        wordCountPass: null,
        retryCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await saveChapter(chapter);

      // Collect previous summaries
      const allChapters = await getChapters(project.id);
      const prevSummaries = allChapters
        .filter((c) => c.status === "completed" && c.summary)
        .sort((a, b) => a.chapterNumber - b.chapterNumber)
        .map((c) => `第${c.chapterNumber}章 ${c.title}: ${c.summary}`)
        .join("\n\n");

      const prompt = buildWritingPrompt({
        chapterNumber: planChapter.chapterNumber,
        chapterTitle: planChapter.title,
        coreEvent: "",
        connectionToPrevious: "",
        introType: "",
        hookDesign: "",
        characters: "",
        scenes: "",
        outline: project.outline,
        characterProfiles: project.characterProfiles,
        previousSummaries: prevSummaries,
      });

      // Stream the chapter
      const content = await streamClaude(
        prompt,
        [{ role: "user", content: `请创作第${planChapter.chapterNumber}章` }],
        (text) => store.appendContent(text),
        { max_tokens: 8192 }
      );

      if (abortRef.current) return;

      // Word count check
      const { wordCount, passed } = checkChapterWordCount(content);

      let finalContent = content;
      if (!passed) {
        // Polish to expand
        const polishPrompt = buildPolishPrompt(content);
        finalContent = await callClaude(
          polishPrompt,
          [{ role: "user", content: "请润色并扩充这个章节" }],
          { max_tokens: 8192 }
        );
        const recheck = checkChapterWordCount(finalContent);
        chapter.wordCount = recheck.wordCount;
        chapter.wordCountPass = recheck.passed;
      } else {
        chapter.wordCount = wordCount;
        chapter.wordCountPass = passed;
      }

      chapter.content = finalContent;
      chapter.status = "completed";

      // Generate summary
      try {
        const summaryPrompt = buildSummaryPrompt(finalContent);
        chapter.summary = await callClaude(summaryPrompt, [
          { role: "user", content: "请生成章节摘要" },
        ], { max_tokens: 500 });
      } catch {
        chapter.summary = finalContent.slice(0, 300) + "...";
      }

      await saveChapter(chapter);
      store.finishChapter(chapter.wordCount ?? 0);

      return chapter;
    },
    [project, store]
  );

  const startWriting = useCallback(async () => {
    setIsWriting(true);
    abortRef.current = false;

    let currentChapters = await loadChapters();
    let next = getNextPendingChapter(currentChapters.chapters);

    while (next && !abortRef.current) {
      try {
        await writeSingleChapter(next);
        currentChapters = await loadChapters();
        next = getNextPendingChapter(currentChapters.chapters);
      } catch (e) {
        console.error("Chapter writing failed:", e);
        store.setError(e instanceof Error ? e.message : "写作失败");
        break;
      }
    }

    if (!abortRef.current) {
      // Phase 4: Validation
      await updateProject(project.id, { status: "validating" });
      const finalChapters = await getChapters(project.id);
      const allPassed = finalChapters.every(
        (c) => c.status === "completed" && c.wordCountPass
      );

      // Retry failed chapters (up to 3 rounds)
      if (!allPassed) {
        for (let round = 0; round < 3; round++) {
          const failed = finalChapters.filter(
            (c) => c.status !== "completed" || !c.wordCountPass
          );
          if (failed.length === 0) break;

          for (const ch of failed) {
            if (abortRef.current) break;
            ch.retryCount += 1;
            ch.status = "failed";
            await saveChapter(ch);

            const planCh = project.writingPlan.chapters.find(
              (p) => p.chapterNumber === ch.chapterNumber
            );
            if (planCh) {
              try {
                await writeSingleChapter(planCh);
              } catch {
                // skip, continue with next
              }
            }
          }
        }
      }

      await updateProject(project.id, { status: "completed" });
      const updated = await getProject(project.id);
      if (updated) setProject(updated);
      await loadChapters();
    }

    setIsWriting(false);
  }, [project.id, loadChapters, getNextPendingChapter, writeSingleChapter, store]);

  const stopWriting = useCallback(() => {
    abortRef.current = true;
    setIsWriting(false);
  }, []);

  const progress =
    project.writingPlan.totalChapters > 0
      ? chapters.filter((c) => c.status === "completed").length /
        project.writingPlan.totalChapters
      : 0;

  if (viewMode === "outline") {
    return (
      <div>
        <div className="flex gap-2 mb-4">
          <TabButton active={false} onClick={() => setViewMode("writing")}>写作</TabButton>
          <TabButton active={true}>大纲</TabButton>
          <TabButton active={false} onClick={() => setViewMode("characters")}>人物</TabButton>
        </div>
        <div className="rounded-xl bg-gray-900 p-6 prose prose-invert max-w-none">
          <pre className="whitespace-pre-wrap text-sm text-gray-300">{project.outline}</pre>
        </div>
      </div>
    );
  }

  if (viewMode === "characters") {
    return (
      <div>
        <div className="flex gap-2 mb-4">
          <TabButton active={false} onClick={() => setViewMode("writing")}>写作</TabButton>
          <TabButton active={false} onClick={() => setViewMode("outline")}>大纲</TabButton>
          <TabButton active={true}>人物</TabButton>
        </div>
        <div className="rounded-xl bg-gray-900 p-6 prose prose-invert max-w-none">
          <pre className="whitespace-pre-wrap text-sm text-gray-300">{project.characterProfiles}</pre>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <TabButton active={true}>写作</TabButton>
        <TabButton active={false} onClick={() => setViewMode("outline")}>大纲</TabButton>
        <TabButton active={false} onClick={() => setViewMode("characters")}>人物</TabButton>
      </div>

      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-400 mb-1">
          <span>
            进度：{chapters.filter((c) => c.status === "completed").length} /{" "}
            {project.writingPlan.totalChapters} 章
          </span>
          <span>{Math.round(progress * 100)}%</span>
        </div>
        <div className="h-2 rounded-full bg-gray-800">
          <div
            className="h-full rounded-full bg-blue-500 transition-all duration-500"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>

      {/* Writing controls */}
      <div className="flex gap-3 mb-6">
        {!isWriting ? (
          <button
            onClick={startWriting}
            className="rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white hover:bg-blue-500"
          >
            {progress > 0 ? "继续写作" : "开始写作"}
          </button>
        ) : (
          <button
            onClick={stopWriting}
            className="rounded-lg bg-red-600 px-6 py-2.5 font-medium text-white hover:bg-red-500"
          >
            暂停
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chapter list */}
        <div className="lg:col-span-1 space-y-2 max-h-[600px] overflow-y-auto">
          {project.writingPlan.chapters.map((planCh) => {
            const ch = chapters.find((c) => c.chapterNumber === planCh.chapterNumber);
            return (
              <button
                key={planCh.chapterNumber}
                onClick={() => {
                  if (ch) setSelectedChapter(ch);
                }}
                className={`w-full text-left rounded-lg border px-3 py-2 transition-colors ${
                  selectedChapter?.chapterNumber === planCh.chapterNumber
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-gray-800 bg-gray-900 hover:border-gray-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300 truncate">
                    第{planCh.chapterNumber}章 {planCh.title}
                  </span>
                  <StatusBadge status={ch?.status ?? "pending"} />
                </div>
                {ch?.wordCount != null && (
                  <div className="mt-1">
                    <WordCountBadge count={ch.wordCount} min={3000} passed={ch.wordCountPass ?? false} />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Content area */}
        <div className="lg:col-span-2">
          {store.isStreaming ? (
            <div>
              <StreamingIndicator />
              <div className="mt-4 rounded-xl bg-gray-900 p-6 max-h-[500px] overflow-y-auto">
                <div className="whitespace-pre-wrap text-gray-300 text-sm leading-relaxed">
                  {store.streamingContent}
                </div>
              </div>
            </div>
          ) : selectedChapter ? (
            <div className="rounded-xl bg-gray-900 p-6 max-h-[600px] overflow-y-auto">
              <h3 className="text-lg font-bold text-gray-100 mb-4">
                第{selectedChapter.chapterNumber}章 {selectedChapter.title}
              </h3>
              <div className="whitespace-pre-wrap text-gray-300 text-sm leading-relaxed novel-content">
                {selectedChapter.content}
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-gray-900 p-12 text-center text-gray-500">
              {isWriting ? "正在准备..." : "选择一个章节查看内容，或点击开始写作"}
            </div>
          )}

          {store.error && (
            <div className="mt-4 rounded-lg bg-red-900/30 border border-red-800 px-4 py-3 text-red-300 text-sm">
              {store.error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TabButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? "bg-blue-600 text-white"
          : "bg-gray-800 text-gray-400 hover:text-gray-200"
      }`}
    >
      {children}
    </button>
  );
}
