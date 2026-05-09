"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCreationStore } from "@/lib/state/creation-store";
import { callClaude, streamClaude } from "@/lib/claude/client";
import { buildTitlePrompt, buildPlanningPrompt } from "@/lib/claude/prompts";
import { saveProject } from "@/lib/db/projects";
import { generateId } from "@/lib/utils/id";
import OptionSelector from "@/components/ui/OptionSelector";
import ProgressStepper from "@/components/ui/ProgressStepper";
import type { ProjectConfig, WritingPlan } from "@/types/project";

// Question option definitions
const genreOptions = [
  { label: "悬疑推理", value: "悬疑推理" },
  { label: "言情", value: "言情" },
  { label: "奇幻玄幻", value: "奇幻玄幻" },
  { label: "科幻未来", value: "科幻未来" },
  { label: "武侠仙侠/历史架空", value: "武侠仙侠/历史架空" },
  { label: "都市现实/成长", value: "都市现实/成长" },
  { label: "自由描述", value: "自由描述" },
];

const protagonistOptions = [
  { label: "男性主角", value: "男性主角" },
  { label: "女性主角", value: "女性主角" },
  { label: "双主角", value: "双主角" },
  { label: "群像戏", value: "群像戏" },
  { label: "自由描述", value: "自由描述" },
];

const conflictOptions = [
  { label: "生死存亡", value: "生死存亡" },
  { label: "查明真相", value: "查明真相" },
  { label: "爱情阻碍", value: "爱情阻碍" },
  { label: "复仇雪恨", value: "复仇雪恨" },
  { label: "权力争夺", value: "权力争夺" },
  { label: "成长突破", value: "成长突破" },
  { label: "守护保护", value: "守护保护" },
  { label: "自由描述", value: "自由描述" },
];

const worldOptions = [
  { label: "现实世界", value: "现实世界" },
  { label: "架空历史", value: "架空历史" },
  { label: "完全虚构世界", value: "完全虚构世界" },
  { label: "未来/科幻世界", value: "未来/科幻世界" },
  { label: "自由描述", value: "自由描述" },
];

const perspectiveOptions = [
  { label: "第三人称限制视角", value: "第三人称限制视角" },
  { label: "第三人称全知视角", value: "第三人称全知视角" },
  { label: "第一人称", value: "第一人称" },
  { label: "多视角切换", value: "多视角切换" },
];

const toneOptions = [
  { label: "紧张刺激", value: "紧张刺激" },
  { label: "温情治愈", value: "温情治愈" },
  { label: "轻松幽默", value: "轻松幽默" },
  { label: "沉重深刻", value: "沉重深刻" },
];

const themeOptions = [
  { label: "成长与蜕变", value: "成长与蜕变" },
  { label: "正义与复仇", value: "正义与复仇" },
  { label: "爱与牺牲", value: "爱与牺牲" },
  { label: "权力与欲望", value: "权力与欲望" },
  { label: "生存与希望", value: "生存与希望" },
  { label: "自由与束缚", value: "自由与束缚" },
];

const readerOptions = [
  { label: "大众读者", value: "大众读者" },
  { label: "青少年读者", value: "青少年读者" },
  { label: "成熟读者", value: "成熟读者" },
];

const chapterCountOptions = [
  { label: "10章", value: "10" },
  { label: "15章", value: "15" },
  { label: "20章", value: "20" },
  { label: "30章", value: "30" },
  { label: "50章", value: "50" },
];

function buildBasicPlan(store: { title: string | null; config: { chapterCount?: number } }): WritingPlan {
  const count = store.config.chapterCount ?? 20;
  return {
    version: 1,
    novelName: store.title ?? "未命名小说",
    totalChapters: count,
    minWordsPerChapter: 3000,
    chapters: Array.from({ length: count }, (_, i) => ({
      chapterNumber: i + 1,
      title: `第${i + 1}章`,
      status: "pending" as const,
      wordCount: null,
      wordCountPass: null,
      retryCount: 0,
    })),
  };
}

export default function CreatePage() {
  const router = useRouter();
  const store = useCreationStore();
  const [phase1Step, setPhase1Step] = useState(0);
  const [titleCandidates, setTitleCandidates] = useState<string[]>([]);
  const [planningLoading, setPlanningLoading] = useState(false);
  const [quickStartText, setQuickStartText] = useState("");
  const [titleLoading, setTitleLoading] = useState(false);
  const [titleStreamingText, setTitleStreamingText] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);
  const [planGenerated, setPlanGenerated] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  // Phase 0: Welcome
  if (store.phase === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <ProgressStepper currentPhase={0} />
        <div className="mt-8 text-center">
          <h1 className="text-3xl font-bold text-gray-100 mb-4">
            开始新创作
          </h1>
          <p className="text-gray-400 mb-8">
            描述你想要创作的小说，或按照引导逐步配置
          </p>
          <textarea
            value={quickStartText}
            onChange={(e) => setQuickStartText(e.target.value)}
            placeholder="在此输入你的创作灵感..."
            className="w-full rounded-xl bg-gray-900 border border-gray-700 px-4 py-3 text-gray-200 placeholder-gray-500 focus:border-blue-500 focus:outline-none min-h-[120px] mb-6"
          />
          <button
            onClick={() => {
              if (quickStartText.trim()) {
                store.updateConfig({ creativeSummary: quickStartText.trim() });
              }
              store.setPhase(1);
              store.setLayer(1);
              setPhase1Step(0);
            }}
            className="rounded-xl bg-blue-600 px-8 py-3 font-medium text-white hover:bg-blue-500"
          >
            开始创作
          </button>
        </div>
      </div>
    );
  }

  // Phase 1: Q&A
  if (store.phase === 1 && store.layer === 1) {
    const steps = [
      {
        question: "选择小说题材类型",
        options: genreOptions,
      },
      {
        question: "选择主角类型",
        options: protagonistOptions,
      },
      {
        question: "选择核心冲突",
        options: conflictOptions,
      },
    ];

    if (phase1Step >= steps.length) {
      // Move to layer 2
      store.setLayer(2);
      return null;
    }

    const currentStep = steps[phase1Step];

    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <ProgressStepper currentPhase={1} />
        <div className="mt-8">
          <div className="text-sm text-gray-500 mb-4">
            第 {phase1Step + 1} 步 / 共 {steps.length} 步
          </div>
          <OptionSelector
            question={currentStep.question}
            options={currentStep.options}
            selectedValue={
              phase1Step === 0
                ? store.config.genre ?? undefined
                : phase1Step === 1
                  ? store.config.protagonistType ?? undefined
                  : store.config.coreConflict ?? undefined
            }
            onSelect={(val) => {
              if (phase1Step === 0) store.updateConfig({ genre: val });
              else if (phase1Step === 1) store.updateConfig({ protagonistType: val });
              else store.updateConfig({ coreConflict: val });
              setPhase1Step(phase1Step + 1);
            }}
          />
        </div>
      </div>
    );
  }

  // Phase 1 Layer 2: Optional questions
  if (store.phase === 1 && store.layer === 2) {
    const optionalSteps = [
      { question: "世界观设定", options: worldOptions, key: "worldSetting" as const },
      {
        question: "叙事视角",
        options: perspectiveOptions,
        key: "narrativePerspective" as const,
      },
      {
        question: "氛围基调",
        options: toneOptions,
        key: "tone" as const,
      },
      {
        question: "核心主题",
        options: themeOptions,
        key: "coreTheme" as const,
      },
      {
        question: "目标读者",
        options: readerOptions,
        key: "targetReader" as const,
      },
      {
        question: "章节数量",
        options: chapterCountOptions,
        key: "chapterCount" as const,
      },
    ];

    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <ProgressStepper currentPhase={1} />
        <div className="mt-8 space-y-6">
          {optionalSteps.map((step, i) => {
            const selectedVal = step.key === "chapterCount"
              ? String(store.config.chapterCount ?? "")
              : (store.config[step.key] as string | undefined);

            return (
              <OptionSelector
                key={step.key}
                question={step.question}
                options={step.options}
                allowSkip={i < 4}
                allowRandom={step.key === "worldSetting"}
                selectedValue={selectedVal}
                onSelect={(val) => {
                  if (step.key === "chapterCount") {
                    store.updateConfig({ chapterCount: parseInt(val) || 20 });
                  } else {
                    store.updateConfig({ [step.key]: val });
                  }
                }}
              />
            );
          })}

          <div className="pt-4">
            <button
              onClick={() => store.setLayer(3)}
              className="rounded-xl bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-500"
            >
              下一步：生成标题
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Phase 1 Layer 3: Title selection
  if (store.phase === 1 && store.layer === 3) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <ProgressStepper currentPhase={1} />
        <div className="mt-8">
          <h2 className="text-xl font-bold text-gray-100 mb-4">
            选择小说标题
          </h2>

          {titleCandidates.length === 0 ? (
            <div className="text-gray-400">
              <p className="mb-4">
                点击下方按钮生成候选标题，或直接输入标题
              </p>
              {titleLoading && !titleStreamingText && (
                <div className="mb-4 flex items-center gap-2 text-blue-400 text-sm">
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                  正在调用 AI 生成标题，请稍候...
                </div>
              )}
              {titleStreamingText && (
                <div className="mb-4 rounded-lg bg-gray-800 p-3 text-sm text-gray-300 whitespace-pre-wrap max-h-40 overflow-y-auto border border-gray-700">
                  {titleStreamingText}
                  <span className="animate-pulse">▍</span>
                </div>
              )}
              <div className="flex flex-col gap-3">
                <button
                  onClick={async () => {
                    setTitleLoading(true);
                    setTitleStreamingText("");
                    setErrorMsg(null);
                    try {
                      const prompt = buildTitlePrompt({
                        genre: store.config.genre ?? "",
                        coreConflict: store.config.coreConflict ?? "",
                        protagonistInfo: `${store.config.protagonistType ?? ""} ${store.config.protagonistOccupation ?? ""} ${store.config.protagonistPersonality ?? ""}`.trim(),
                        coreTheme: store.config.coreTheme,
                        tone: store.config.tone,
                        creativeSummary: store.config.creativeSummary,
                        candidateCount: 5,
                      });

                      // 用流式调用，实时显示生成过程
                      const result = await streamClaude(
                        prompt,
                        [{ role: "user", content: "请生成候选标题" }],
                        (text) => {
                          setTitleStreamingText((prev: string) => prev + text);
                        },
                        { max_tokens: 500 }
                      );

                      // 解析标题：清理思考标签后多策略匹配
                      let cleanResult = result;
                      // 移除 <think...</think_tags> (DeepSeek R1 思考过程)
                      cleanResult = cleanResult.replace(/<think[\s\S]*?<\/think>/gi, "");
                      cleanResult = cleanResult.replace(/<think[\s\S]*/gi, "");
                      // 移除 markdown 标记
                      cleanResult = cleanResult.replace(/^#{1,3}\s*/gm, "");
                      cleanResult = cleanResult.replace(/\*\*/g, "");

                      const titles: string[] = [];

                      // 策略1: 匹配《》
                      for (const line of cleanResult.split("\n")) {
                        const m = line.match(/《(.+?)》/);
                        if (m && m[1].length >= 2) titles.push(m[1].trim());
                      }

                      // 策略2: 匹配编号行 "1. xxx" "1、xxx"
                      if (titles.length === 0) {
                        for (const line of cleanResult.split("\n")) {
                          const m = line.match(/^\d+[\.\、\)]\s*(.{2,20})/);
                          if (m) titles.push(m[1].trim());
                        }
                      }

                      // 策略3: 匹配 "- xxx" 列表项
                      if (titles.length === 0) {
                        for (const line of cleanResult.split("\n")) {
                          const m = line.match(/^[-*]\s+(.{2,20})/);
                          if (m) titles.push(m[1].trim());
                        }
                      }

                      // 策略4: 取所有 2-15 字的非空行（宽松兜底）
                      if (titles.length === 0) {
                        for (const line of cleanResult.split("\n")) {
                          const t = line.trim().replace(/^[·\-\*\d\.\、\)]+\s*/, "");
                          if (t.length >= 2 && t.length <= 15) {
                            titles.push(t);
                          }
                        }
                      }

                      // 去重
                      const unique = [...new Set(titles)].slice(0, 6);
                      setTitleCandidates(unique.length > 0 ? unique : ["未命名小说"]);
                    } catch (e) {
                      setErrorMsg(e instanceof Error ? e.message : "生成失败，请检查 API 设置是否正确");
                    } finally {
                      setTitleLoading(false);
                      setTitleStreamingText("");
                    }
                  }}
                  disabled={titleLoading}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {titleLoading ? "正在生成..." : "生成标题"}
                </button>
                {errorMsg && (
                  <div className="rounded-lg bg-red-900/30 border border-red-800 px-4 py-2 text-sm text-red-300">
                    {errorMsg}
                  </div>
                )}
                <div className="mt-3">
                  <label className="block text-sm text-gray-400 mb-1.5">或手动输入标题</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="输入小说标题"
                      className="flex-1 rounded-lg bg-gray-800 border border-gray-700 px-4 py-2 text-sm text-gray-100 placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && e.currentTarget.value.trim()) {
                          setTitleCandidates([e.currentTarget.value.trim()]);
                        }
                      }}
                    />
                    <button
                      onClick={(e) => {
                        const input = (e.currentTarget.previousElementSibling as HTMLInputElement);
                        if (input?.value?.trim()) setTitleCandidates([input.value.trim()]);
                      }}
                      className="rounded-lg bg-gray-800 border border-gray-700 px-4 py-2 text-sm text-gray-300 hover:text-gray-100 hover:border-gray-600"
                    >
                      使用
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {titleCandidates.map((title) => {
                // 清理显示：如果标题已含《》则不重复包裹
                const display = title.startsWith("《") ? title : `《${title}》`;
                return (
                <button
                  key={title}
                  onClick={() => setSelectedTitle(title.replace(/《|》/g, ""))}
                  className={`w-full rounded-xl border px-4 py-3 text-left ${
                    selectedTitle === title
                      ? "border-blue-500 bg-blue-500/10 text-blue-300"
                      : "border-gray-700 bg-gray-900 text-gray-300 hover:border-gray-600"
                  }`}
                >
                  {display}
                </button>
                );
              })}
              <div className="pt-4 flex gap-3">
                <button
                  onClick={() => {
                    if (selectedTitle) {
                      store.setTitle(selectedTitle);
                      store.setPhase(2);
                    }
                  }}
                  disabled={!selectedTitle}
                  className="rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  确认标题
                </button>
                <button
                  onClick={() => {
                    setTitleCandidates([]);
                    setSelectedTitle(null);
                  }}
                  className="rounded-lg border border-gray-700 px-4 py-2.5 text-sm text-gray-400 hover:text-gray-200"
                >
                  重新生成
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Phase 2: Planning (auto-generate on first entry)
  if (store.phase === 2) {
    if (!planGenerated && !planningLoading && !store.outline) {
      setPlanningLoading(true);
      const generatePlan = async () => {
        try {
          const config = store.config;
          const prompt = buildPlanningPrompt({
            genre: config.genre ?? "",
            creativeSummary: config.creativeSummary,
            protagonistType: config.protagonistType ?? "",
            protagonistOccupation: config.protagonistOccupation,
            protagonistPersonality: config.protagonistPersonality,
            coreConflict: config.coreConflict ?? "",
            drivingForce: config.drivingForce,
            worldSetting: config.worldSetting,
            narrativePerspective: config.narrativePerspective,
            tone: config.tone,
            coreTheme: config.coreTheme,
            targetReader: config.targetReader,
            styleReference: config.styleReference,
            chapterCount: config.chapterCount ?? 20,
            specialRequirements: config.specialRequirements,
            title: store.title ?? "未命名小说",
          });

          const result = await callClaude(
            prompt,
            [{ role: "user", content: "请根据以上配置生成完整规划" }],
            { max_tokens: 8192 }
          );

          // Clean <think/> tags — but keep content if stripping removes everything
          let cleanResult = result;
          const stripped = result.replace(/<think[\s\S]*?<\/think\s*>/gi, "").replace(/<think[\s\S]*/gi, "").trim();
          if (stripped.length > 20) {
            cleanResult = stripped;
          } else {
            // All content inside think tags — just remove tag markers, keep content
            cleanResult = result.replace(/<\/?(think)[^>]*>/gi, "");
          }

          // Flexible regex: tolerate spaces, markdown #, and case variations
          const outlineMatch = cleanResult.match(
            /#{0,4}\s*###?\s*PART[_\s]*1[\s:]*OUTLINE\s*###?([\s\S]*?)(?=###?\s*PART[_\s]*2|$)/i
          );
          const charactersMatch = cleanResult.match(
            /#{0,4}\s*###?\s*PART[_\s]*2[\s:]*CHARACTERS\s*###?([\s\S]*?)(?=###?\s*PART[_\s]*3|$)/i
          );
          const planMatch = cleanResult.match(
            /#{0,4}\s*###?\s*PART[_\s]*3[\s:]*WRITING[\s_]*PLAN\s*###?([\s\S]*)/i
          );

          const outlineText = outlineMatch?.[1]?.trim();
          const charactersText = charactersMatch?.[1]?.trim();
          const planText = planMatch?.[1]?.trim();

          // Extract characters section by keyword if regex didn't match
          let finalCharacters = charactersText || "";
          if (!finalCharacters) {
            const charSplit = cleanResult.match(/[\s\S]*?((?:##\s*)?(?:人物|角色|人物档案|人物设定|Character)[^\n]*\n[\s\S]*)/i);
            if (charSplit?.[1]) {
              const endMatch = charSplit[1].match(/^([\s\S]*?)(?=\{[\s\S]*?"totalChapters"|```json|$)/i);
              finalCharacters = (endMatch?.[1] || charSplit[1]).trim();
            }
          }

          // Extract outline: everything before the character section
          let finalOutline = outlineText || "";
          if (!finalOutline) {
            const charStart = cleanResult.search(/(?:##\s*)?(?:人物|角色|人物档案|人物设定|Character)/i);
            if (charStart > 50) {
              finalOutline = cleanResult.substring(0, charStart).trim();
            }
          }
          if (!finalOutline) {
            finalOutline = cleanResult.trim();
          }
          if (!finalOutline) {
            finalOutline = result.replace(/<\/?think[^>]*>/gi, "").trim() || "(为返回有效内容，请重试)";
          }
          store.setOutline(finalOutline);

          if (finalCharacters) {
            store.setCharacterProfiles(finalCharacters);
          }

          if (planText) {
            try {
              const planJson = JSON.parse(
                planText.replace(/```json\n?/g, "").replace(/```\n?/g, "")
              );
              store.setWritingPlan(planJson);
            } catch {
              store.setWritingPlan(buildBasicPlan(store));
            }
          } else {
            // Try to find JSON block anywhere in the result
            const jsonMatch = cleanResult.match(/\{[\s\S]*"totalChapters"[\s\S]*"chapters"[\s\S]*\}/);
            if (jsonMatch) {
              try {
                store.setWritingPlan(JSON.parse(
                  jsonMatch[0].replace(/```json\n?/g, "").replace(/```\n?/g, "")
                ));
              } catch {
                store.setWritingPlan(buildBasicPlan(store));
              }
            } else {
              store.setWritingPlan(buildBasicPlan(store));
            }
          }

          setPlanGenerated(true);
          setPlanningLoading(false);
        } catch (e: unknown) {
          setPlanError(e instanceof Error ? e.message : "规划生成失败");
          setPlanningLoading(false);
        }
      };
      generatePlan();
    }

    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <ProgressStepper currentPhase={2} />

        {planningLoading ? (
          <div className="mt-12 text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent mb-4" />
            <div className="text-lg text-gray-300 mb-2">正在生成规划...</div>
            <div className="text-sm text-gray-500">
              AI 正在根据你的配置生成大纲、人物档案和写作计划，大约需要 30-60 秒
            </div>
          </div>
        ) : planError ? (
          <div className="mt-8 text-center">
            <div className="text-red-400 mb-4">{planError}</div>
            <button
              onClick={() => {
                setPlanError(null);
                setPlanGenerated(false);
                store.setOutline("");
                store.setCharacterProfiles("");
              }}
              className="rounded-lg bg-blue-600 px-6 py-2.5 text-white hover:bg-blue-500"
            >
              重试
            </button>
          </div>
        ) : (
          <div className="mt-8">
            <h2 className="text-xl font-bold text-gray-100 mb-4">
              《{store.title}》— 规划完成
            </h2>

            <div className="space-y-4">
              <details open className="rounded-xl bg-gray-900 p-4">
                <summary className="cursor-pointer font-medium text-gray-200 mb-2">
                  大纲
                </summary>
                <div className="text-sm text-gray-400 whitespace-pre-wrap mt-2 max-h-[600px] overflow-y-auto">
                  {store.outline ?? "大纲生成中..."}
                  {store.characterProfiles && (
                    <>
                      {`

`}
                      {store.characterProfiles}
                    </>
                  )}
                </div>
              </details>

              {store.writingPlan && (
                <div className="rounded-xl bg-gray-900 p-4">
                  <h3 className="font-medium text-gray-200 mb-2">
                    写作计划：{store.writingPlan.totalChapters} 章
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
                    {store.writingPlan.chapters.map((ch) => (
                      <div
                        key={ch.chapterNumber}
                        className="text-xs text-gray-500 rounded bg-gray-800 px-2 py-1"
                      >
                        第{ch.chapterNumber}章 {ch.title}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 flex gap-3">
                <button
                  onClick={() => store.setPhase(3)}
                  className="rounded-xl bg-blue-600 px-8 py-3 font-medium text-white hover:bg-blue-500"
                >
                  确认规划，开始写作
                </button>
                <button
                  onClick={() => {
                    store.setLayer(3);
                    store.setPhase(1);
                  }}
                  className="rounded-xl border border-gray-700 px-6 py-3 text-gray-400 hover:text-gray-200"
                >
                  返回修改
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Phase 3: Redirect to project page
  if (store.phase === 3) {
    // Create project in DB and redirect
    const projectId = store.projectId ?? generateId();
    const createAndRedirect = async () => {
      const project = {
        id: projectId,
        title: store.title ?? "未命名小说",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: "in_progress" as const,
        config: store.config as ProjectConfig,
        outline: store.outline ?? "",
        characterProfiles: store.characterProfiles ?? "",
        writingPlan: store.writingPlan ?? {
          version: 1,
          novelName: store.title ?? "未命名小说",
          totalChapters: store.config.chapterCount ?? 20,
          minWordsPerChapter: 3000,
          chapters: [],
        },
      };
      await saveProject(project);
      router.push(`/projects/${projectId}`);
    };

    // Use a flag to avoid double execution
    if (!store.projectId) {
      store.setProjectId(projectId);
    }

    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <ProgressStepper currentPhase={3} />
        <div className="mt-12 text-center">
          <button
            onClick={createAndRedirect}
            className="rounded-xl bg-blue-600 px-8 py-3 font-medium text-white hover:bg-blue-500"
          >
            进入写作工坊
          </button>
        </div>
      </div>
    );
  }

  return null;
}
