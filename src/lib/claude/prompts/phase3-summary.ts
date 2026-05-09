export function buildSummaryPrompt(chapterContent: string): string {
  return `请为以下章节内容生成一段300-500字的摘要，概括核心内容、重要情节、人物变化、悬念揭示。

## 章节内容
${chapterContent}

直接输出摘要文字，不要输出标题或其他格式。`;
}
