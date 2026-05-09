import { create } from "zustand";
import type { ProjectConfig, WritingPlan } from "@/types/project";

interface CreationStore {
  phase: number;
  layer: number | null;
  config: Partial<ProjectConfig>;
  title: string | null;
  projectId: string | null;
  outline: string | null;
  characterProfiles: string | null;
  writingPlan: WritingPlan | null;

  setPhase: (phase: number) => void;
  setLayer: (layer: number | null) => void;
  updateConfig: (updates: Partial<ProjectConfig>) => void;
  setTitle: (title: string) => void;
  setProjectId: (id: string) => void;
  setOutline: (outline: string) => void;
  setCharacterProfiles: (profiles: string) => void;
  setWritingPlan: (plan: WritingPlan) => void;
  reset: () => void;
}

const initialState = {
  phase: 0,
  layer: null,
  config: {} as Partial<ProjectConfig>,
  title: null,
  projectId: null,
  outline: null,
  characterProfiles: null,
  writingPlan: null,
};

export const useCreationStore = create<CreationStore>()((set) => ({
  ...initialState,
  setPhase: (phase) => set({ phase }),
  setLayer: (layer) => set({ layer }),
  updateConfig: (updates) =>
    set((state) => ({ config: { ...state.config, ...updates } })),
  setTitle: (title) => set({ title }),
  setProjectId: (id) => set({ projectId: id }),
  setOutline: (outline) => set({ outline }),
  setCharacterProfiles: (profiles) => set({ characterProfiles: profiles }),
  setWritingPlan: (plan) => set({ writingPlan: plan }),
  reset: () => set(initialState),
}));
