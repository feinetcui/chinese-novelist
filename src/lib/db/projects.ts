import { db } from "./index";
import type { Project, Chapter } from "@/types/project";

export async function getAllProjects(): Promise<Project[]> {
  return db.projects.orderBy("updatedAt").reverse().toArray();
}

export async function getProject(id: string): Promise<Project | undefined> {
  return db.projects.get(id);
}

export async function saveProject(project: Project): Promise<void> {
  await db.projects.put(project);
}

export async function updateProject(
  id: string,
  updates: Partial<Project>
): Promise<void> {
  await db.projects.update(id, { ...updates, updatedAt: new Date().toISOString() });
}

export async function deleteProject(id: string): Promise<void> {
  await db.transaction("rw", [db.projects, db.chapters], async () => {
    await db.chapters.where("projectId").equals(id).delete();
    await db.projects.delete(id);
  });
}

export async function getChapters(projectId: string): Promise<Chapter[]> {
  return db.chapters
    .where("projectId")
    .equals(projectId)
    .sortBy("chapterNumber");
}

export async function getChapter(
  projectId: string,
  chapterNumber: number
): Promise<Chapter | undefined> {
  return db.chapters
    .where("projectId")
    .equals(projectId)
    .and((c) => c.chapterNumber === chapterNumber)
    .first();
}

export async function saveChapter(chapter: Chapter): Promise<void> {
  await db.chapters.put(chapter);
}

export async function updateChapter(
  id: string,
  updates: Partial<Chapter>
): Promise<void> {
  await db.chapters.update(id, {
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}

export async function getIncompleteProjects(): Promise<Project[]> {
  const all = await db.projects.toArray();
  return all.filter(
    (p) => p.status === "in_progress" || p.status === "validating"
  );
}
