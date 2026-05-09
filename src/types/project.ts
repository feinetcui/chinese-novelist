export interface ProjectConfig {
  genre: string;
  creativeSummary?: string;
  protagonistType: string;
  protagonistOccupation?: string;
  protagonistPersonality?: string;
  keySupportingChars?: string;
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
}

export interface WritingPlanChapter {
  chapterNumber: number;
  title: string;
  status: "pending" | "in_progress" | "completed" | "failed";
  wordCount: number | null;
  wordCountPass: boolean | null;
  retryCount: number;
}

export interface WritingPlan {
  version: number;
  novelName: string;
  totalChapters: number;
  minWordsPerChapter: number;
  chapters: WritingPlanChapter[];
}

export type ProjectStatus =
  | "creating"
  | "planning"
  | "in_progress"
  | "validating"
  | "completed";

export interface Project {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  status: ProjectStatus;
  config: ProjectConfig;
  outline: string;
  characterProfiles: string;
  writingPlan: WritingPlan;
  validationReport?: ValidationReport;
}

export interface ValidationReport {
  totalChapters: number;
  totalWordCount: number;
  passRate: number;
  chapterResults: {
    chapterNumber: number;
    title: string;
    wordCount: number;
    passed: boolean;
    retries: number;
  }[];
}

export interface Chapter {
  id: string;
  projectId: string;
  chapterNumber: number;
  title: string;
  content: string;
  summary?: string;
  status: "pending" | "in_progress" | "completed" | "failed";
  wordCount: number | null;
  wordCountPass: boolean | null;
  retryCount: number;
  createdAt: string;
  updatedAt: string;
}
