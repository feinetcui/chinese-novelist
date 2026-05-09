export interface CreationHistoryEntry {
  title: string;
  genre: string;
  chapterCount: number;
  completedAt: string;
}

export interface UserPreferences {
  id: "default";
  updatedAt: string;
  preferences: {
    favoriteGenres: string[];
    preferredProtagonist: string;
    preferredPerspective: string;
    preferredTone: string;
    typicalChapterCount: number | null;
    styleReferences: string[];
    dislikes: string[];
    creationHistory: CreationHistoryEntry[];
  };
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  id: "default",
  updatedAt: new Date().toISOString().split("T")[0],
  preferences: {
    favoriteGenres: [],
    preferredProtagonist: "",
    preferredPerspective: "",
    preferredTone: "",
    typicalChapterCount: null,
    styleReferences: [],
    dislikes: [],
    creationHistory: [],
  },
};
