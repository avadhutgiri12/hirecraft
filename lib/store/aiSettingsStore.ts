"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AIProviderSettings, AISettings } from "./types";

const STORAGE_KEY = "hirecraft:ai:v1";
const STORAGE_VERSION = 1;

const DEFAULT_PROVIDERS: AIProviderSettings[] = [
  {
    id: "gemini",
    name: "Google Gemini",
    apiKey: "",
    model: "gemini-1.5-flash",
    isActive: false,
  },
  {
    id: "openai",
    name: "OpenAI",
    apiKey: "",
    model: "gpt-4o-mini",
    isActive: false,
  },
  {
    id: "anthropic",
    name: "Anthropic",
    apiKey: "",
    model: "claude-3-haiku-20240307",
    isActive: false,
  },
  {
    id: "groq",
    name: "Groq",
    apiKey: "",
    model: "llama-3.1-8b-instant",
    isActive: false,
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    apiKey: "",
    model: "meta-llama/llama-3.1-8b-instruct:free",
    isActive: false,
  },
  {
    id: "custom",
    name: "Custom OpenAI-Compatible",
    apiKey: "",
    model: "",
    baseUrl: "",
    isActive: false,
  },
];

const migrate = (persistedState: unknown, version: number): unknown => {
  if (version === 0) {
    const state = persistedState as { state?: AISettings };
    if (state.state?.providers) {
      // Ensure all default providers exist
      const existingIds = new Set(state.state.providers.map((p) => p.id));
      for (const defaultProvider of DEFAULT_PROVIDERS) {
        if (!existingIds.has(defaultProvider.id)) {
          state.state.providers.push(defaultProvider);
        }
      }
    }
    return state;
  }
  return persistedState;
};

interface AIState {
  providers: AIProviderSettings[];
  activeProviderId: string | null;

  // Actions
  updateProvider: (id: string, updates: Partial<AIProviderSettings>) => void;
  setActiveProvider: (id: string | null) => void;
  removeProviderKey: (id: string) => void;
  clearAllData: () => void;
  getActiveProvider: () => AIProviderSettings | null;
  testProviderConnection: (id: string) => Promise<{ success: boolean; error?: string }>;
}

export const useAIStore = create<AIState>()(
  persist(
    (set, get) => ({
      providers: DEFAULT_PROVIDERS,
      activeProviderId: null,

      updateProvider: (id: string, updates: Partial<AIProviderSettings>) => {
        set((state) => ({
          providers: state.providers.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        }));
      },

      setActiveProvider: (id: string | null) => {
        set({ activeProviderId: id });
      },

      removeProviderKey: (id: string) => {
        set((state) => ({
          providers: state.providers.map((p) =>
            p.id === id ? { ...p, apiKey: "", isActive: false } : p
          ),
          activeProviderId: state.activeProviderId === id ? null : state.activeProviderId,
        }));
      },

      clearAllData: () => {
        set({
          providers: DEFAULT_PROVIDERS.map((p) => ({ ...p, apiKey: "", isActive: false })),
          activeProviderId: null,
        });
      },

      getActiveProvider: () => {
        const { providers, activeProviderId } = get();
        return providers.find((p) => p.id === activeProviderId) || null;
      },

      testProviderConnection: async (id: string) => {
        const provider = get().providers.find((p) => p.id === id);
        if (!provider || !provider.apiKey) {
          return { success: false, error: "No API key configured" };
        }

        try {
          // This will be implemented in the AI provider layer
          // For now, just validate the key format
          if (provider.apiKey.length < 10) {
            return { success: false, error: "API key appears too short" };
          }
          return { success: true };
        } catch (error) {
          return { success: false, error: error instanceof Error ? error.message : "Connection failed" };
        }
      },
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      migrate,
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// Selectors
export const selectProviders = (state: AIState) => state.providers;
export const selectActiveProvider = (state: AIState) =>
  state.providers.find((p) => p.id === state.activeProviderId) || null;