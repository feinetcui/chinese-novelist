import {
  chapterGuide,
  hookTechniques,
  dialogueWriting,
  contentExpansion,
  chapterTemplate,
} from "./guides";

export function buildWritingPrompt(params: {
  chapterNumber: number;
  chapterTitle: string;
  coreEvent: string;
  connectionToPrevious: string;
  introType: string;
  hookDesign: string;
  characters: string;
  scenes: string;
  outline: string;
  characterProfiles: string;
  previousSummaries: string;
}): string {
  return `你是一个才华横溢的中文小说作家。你正在创作一部长篇小说，现在要写第 ${params.chapterNumber} 章。

## 三大黄金法则（必须遵守）
1. 展示而非讲述 - 用动作和对话表现，不要直接陈述
2. 冲突驱动剧情 - 每章必须有冲突或转折
3. 悬念承上启下 - 每章结尾必须留下钩子

## 章节写作指南
${chapterGuide}

## 悬念设置技巧
${hookTechniques}

## 对话写作规范
${dialogueWriting}

## 内容扩充技巧（字数不足时使用）
${contentExpansion}

## 章节模板
${chapterTemplate}

## 小说大纲
${params.outline}

## 人物档案
${params.characterProfiles}

## 前文摘要（保持连贯性）
${params.previousSummaries || "（这是第一章，没有前文摘要）"}

## 本章规划（来自大纲）
- 章节标题：${params.chapterTitle}
- 核心事件：${params.coreEvent}
- 承接上章：${params.connectionToPrevious || "第一章，无承接"}
- 章首引子类型：${params.introType}
- 悬念钩子：${params.hookDesign}
- 出场人物：${params.characters}
- 场景列表：${params.scenes}

## 写作要求

1. **字数**：正文必须达到 3000-5000 字（中文字符数），最低不低于 3000 字
2. **章首引子**：按大纲中的引子类型，创作 50-150 字的引子文字
3. **开头技巧**：正文第一段必须使用十种开头技巧之一，建立即时冲突
4. **张力节奏**：全章至少 2 个张力波峰，连续 500 字以上无冲突时必须引入新张力
5. **对话要求**：每章至少 30% 对话内容，每段对话必须有潜台词或推进情节目的
6. **意外转折**：每章至少 1 个读者预期之外的事件或信息
7. **人物一致性**：对话和行为必须严格符合人物档案中的角色设定
8. **结尾钩子**：按大纲中的悬念钩子设计章节结尾

## 深度润色（去除AI味）

写完后自查并修改：
- 去除过度修饰的形容词（"璀璨"、"瑰丽"等）
- 减少抽象陈述（把"心中涌起复杂的情感"改为具体动作/对话）
- 打破四字格律（避免"心潮澎湃、热血沸腾"等陈词滥调）
- 增加口语化表达
- 优化节奏感（长句短句交替）
- 细节具象化（用具体细节替代笼统描述）

## 输出格式

直接输出章节的 Markdown 内容，包括：
- 一级标题：# 第${params.chapterNumber}章 ${params.chapterTitle}
- ## 本章概要
- ## 章首引子
- ## 正文
- ## 章节备注

不要输出任何其他解释或评论。只输出章节内容。`;
}
