import {
  plotStructures,
  outlineTemplate,
  characterTemplate,
  characterBuilding,
  hookTechniques,
} from "./guides";

export function buildPlanningPrompt(config: {
  genre: string;
  creativeSummary?: string;
  protagonistType: string;
  protagonistOccupation?: string;
  protagonistPersonality?: string;
  coreConflict: string;
  drivingForce?: string;
  worldSetting?: string;
  narrativePerspective?: string;
  tone?: string;
  coreTheme?: string;
  targetReader?: string;
  styleReference?: string;
  chapterCount: number;
  specialRequirements?: string;
  title: string;
}): string {
  return `你是一个专业的中文小说策划师。你需要根据用户提供的创作配置，生成完整的小说规划。

## 三大黄金法则
1. 展示而非讲述 - 用动作和对话表现，不要直接陈述
2. 冲突驱动剧情 - 每章必须有冲突或转折
3. 悬念承上启下 - 每章结尾必须留下钩子

## 情节结构参考
${plotStructures}

## 大纲模板
${outlineTemplate}

## 人物档案模板
${characterTemplate}

## 人物塑造指南
${characterBuilding}

## 悬念技巧
${hookTechniques}

## 用户的创作配置
- 小说标题：《${config.title}》
- 题材：${config.genre}
${config.creativeSummary ? `## 用户的创作灵感（必须作为核心依据融入规划）\n${config.creativeSummary}\n` : ""}
- 主角类型：${config.protagonistType}
- 主角职业：${config.protagonistOccupation || "待定"}
- 主角性格：${config.protagonistPersonality || "待定"}
- 核心冲突：${config.coreConflict}
- 驱动力：${config.drivingForce || "待定"}
- 世界观：${config.worldSetting || "现实世界"}
- 叙事视角：${config.narrativePerspective || "第三人称限制视角"}
- 基调：${config.tone || "紧张刺激"}
- 核心主题：${config.coreTheme || "待定"}
- 目标读者：${config.targetReader || "大众读者"}
- 风格参考：${config.styleReference || "无"}
- 章节数：${config.chapterCount} 章
- 特殊要求：${config.specialRequirements || "无"}

## 输出要求

请生成以下三个部分，用特殊的分隔标记区分：

###PART_1: OUTLINE###
按照大纲模板格式，生成完整的大纲。包括：
- 基本信息（题材、章节数、目标字数、核心冲突）
- 章节规划表（7列：章节、标题、核心事件、承接上章、章首引子类型、悬念钩子、出场人物、场景列表）
- 全书悬念线（主线悬念、支线悬念、终极揭秘）

###PART_2: CHARACTERS###
按照人物档案模板格式，生成详细的人物档案。包括：
- 主角档案（年龄/职业、外貌特征、性格核心、核心价值观、最大恐惧、致命缺陷、内心渴望、背景故事、说话风格/口头禅）
- 反派档案（同上格式，必须有自己的逻辑和深层动机）
- 主要配角档案（3-5个，简化格式）
注意：每个角色的性格核心、致命缺陷、说话风格/口头禅、恐惧/弱项、背景故事都要具体到可以直接指导写作的程度

###PART_3: WRITING_PLAN###
输出一个 JSON 对象，格式如下：
{
  "version": 1,
  "novelName": "${config.title}",
  "totalChapters": ${config.chapterCount},
  "minWordsPerChapter": 3000,
  "chapters": [
    {
      "chapterNumber": 1,
      "title": "章节标题",
      "status": "pending",
      "wordCount": null,
      "wordCountPass": null,
      "retryCount": 0
    }
  ]
}`;
}
