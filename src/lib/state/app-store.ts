import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ApiProtocol = "anthropic" | "openai";

interface AppStore {
  apiKey: string | null;
  apiUrl: string;
  modelName: string;
  apiProtocol: ApiProtocol;
  apiKeyModalOpen: boolean;
  setApiKey: (key: string) => void;
  setApiUrl: (url: string) => void;
  setModelName: (name: string) => void;
  setApiProtocol: (protocol: ApiProtocol) => void;
  clearApiKey: () => void;
  setApiKeyModalOpen: (open: boolean) => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      apiKey: null,
      apiUrl: "https://api.anthropic.com",
      modelName: "claude-sonnet-4-20250514",
      apiProtocol: "anthropic",
      apiKeyModalOpen: false,
      setApiKey: (key: string) => set({ apiKey: key, apiKeyModalOpen: false }),
      setApiUrl: (url: string) => set({ apiUrl: url }),
      setModelName: (name: string) => set({ modelName: name }),
      setApiProtocol: (protocol: ApiProtocol) => set({ apiProtocol: protocol }),
      clearApiKey: () => set({ apiKey: null }),
      setApiKeyModalOpen: (open: boolean) => set({ apiKeyModalOpen: open }),
    }),
    {
      name: "chinese-novelist-api-key",
      partialize: (state) => ({
        apiKey: state.apiKey,
        apiUrl: state.apiUrl,
        modelName: state.modelName,
        apiProtocol: state.apiProtocol,
      }),
    }
  )
);
