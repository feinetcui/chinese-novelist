import JSZip from "jszip";
import { getProject, getChapters } from "@/lib/db/projects";

export async function exportProject(projectId: string): Promise<Blob> {
  const project = await getProject(projectId);
  if (!project) throw new Error("项目不存在");

  const chapters = await getChapters(projectId);
  const zip = new JSZip();

  // Add outline
  zip.file("01-大纲.md", project.outline);

  // Add character profiles
  zip.file("00-人物档案.md", project.characterProfiles);

  // Add writing plan
  zip.file(
    "02-写作计划.json",
    JSON.stringify(project.writingPlan, null, 2)
  );

  // Add chapters
  const sortedChapters = chapters
    .filter((c) => c.status === "completed")
    .sort((a, b) => a.chapterNumber - b.chapterNumber);

  for (const ch of sortedChapters) {
    const num = String(ch.chapterNumber).padStart(2, "0");
    zip.file(`第${num}章-${ch.title}.md`, ch.content);
  }

  // Add a README
  const readme = `# 《${project.title}》

- 题材：${project.config.genre}
- 章节数：${sortedChapters.length}
- 创建时间：${project.createdAt}

## 文件说明
- 01-大纲.md — 故事大纲
- 00-人物档案.md — 人物档案
- 02-写作计划.json — 写作计划（JSON）
- 第XX章-标题.md — 各章节内容

由中文小说创作助手生成
`;
  zip.file("README.md", readme);

  return zip.generateAsync({ type: "blob" });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
