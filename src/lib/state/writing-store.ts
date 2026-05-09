import { create } from "zustand";

interface WritingStore {
  currentChapter: number | null;
  streamingContent: string;
  isStreaming: boolean;
  error: string | null;
  completedCount: number;
  totalCount: number;

  startChapter: (chapterNumber: number) => void;
  appendContent: (text: string) => void;
  finishChapter: (wordCount: number) => void;
  setTotalCount: (count: number) => void;
  setError: (error: string) => void;
  incrementCompleted: () => void;
  reset: () => void;
}

export const useWritingStore = create<WritingStore>()((set) => ({
  currentChapter: null,
  streamingContent: "",
  isStreaming: false,
  error: null,
  completedCount: 0,
  totalCount: 0,

  startChapter: (chapterNumber) =>
    set({ currentChapter: chapterNumber, streamingContent: "", isStreaming: true, error: null }),
  appendContent: (text) =>
    set((state) => ({ streamingContent: state.streamingContent + text })),
  finishChapter: () =>
    set((state) => ({
      isStreaming: false,
      completedCount: state.completedCount + 1,
      currentChapter: null,
    })),
  setTotalCount: (count) => set({ totalCount: count }),
  setError: (error) => set({ error, isStreaming: false }),
  incrementCompleted: () =>
    set((state) => ({ completedCount: state.completedCount + 1 })),
  reset: () =>
    set({
      currentChapter: null,
      streamingContent: "",
      isStreaming: false,
      error: null,
      completedCount: 0,
      totalCount: 0,
    }),
}));
