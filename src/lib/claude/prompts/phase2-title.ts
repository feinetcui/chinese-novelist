export function buildTitlePrompt(config: {
  genre: string;
  coreConflict: string;
  protagonistInfo: string;
  coreTheme?: string;
  tone?: string;
  creativeSummary?: string;
  candidateCount: number;
}): string {
  return `根据以下故事元素生成${config.candidateCount}个中文小说标题。

题材：${config.genre}
冲突：${config.coreConflict}
主角：${config.protagonistInfo}
主题：${config.coreTheme || "未指定"}
基调：${config.tone || "未指定"}
${config.creativeSummary ? `创作灵感：${config.creativeSummary}` : ""}

要求：每个标题2-8字，风格多样，避免AI套路。直接输出标题，用《》包裹，每行一个，不要其他内容。`;
}
