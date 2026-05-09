import Dexie, { type Table } from "dexie";
import type { Project, Chapter } from "@/types/project";
import type { UserPreferences } from "@/types/preferences";

class NovelistDB extends Dexie {
  projects!: Table<Project>;
  chapters!: Table<Chapter>;
  preferences!: Table<UserPreferences, string>;

  constructor() {
    super("chinese-novelist");
    this.version(1).stores({
      projects: "id, createdAt, updatedAt, status, title",
      chapters: "id, projectId, chapterNumber, status",
      preferences: "id",
    });
  }
}

export const db = new NovelistDB();
