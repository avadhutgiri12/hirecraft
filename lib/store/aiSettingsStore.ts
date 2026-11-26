"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AIProviderSettings, AISettings } from "./types";
import { testAIProviderConnection } from "../ai/providers";

const STORAGE_KEY = "hirecraft:ai:v1";
const STORAGE_VERSION = 2;

const DEFAULT_PROVIDERS: AIProviderSettings[] = [
  {
    id: "gemini",
    name: "Google Gemini",
    apiKey: "",
    model: "gemini-2.0-flash",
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
    model: "claude-3-5-haiku-latest",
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
  const state = (persistedState || {}) as Partial<AISettings>;
  const existing = Array.isArray(state.providers) ? state.providers : [];
  const existingMap = new Map(existing.map((p) => [p.id, p]));

  const mergedProviders = DEFAULT_PROVIDERS.map((def) => {
    const saved = existingMap.get(def.id);
    if (!saved) return def;
    return {
      ...def,
      ...saved,
      model: saved.model || def.model,
    };
  });

  if (version < 2) {
    return {
      providers: mergedProviders,
      activeProviderId: state.activeProviderId || null,
    };
  }

  return {
    providers: mergedProviders,
    activeProviderId: state.activeProviderId || null,
  };
};

interface AIState {
  providers: AIProviderSettings[];
  activeProviderId: string | null;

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
        set((state) => {
          const updatedProviders = state.providers.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          );
          // Auto-select as active provider if user adds a key and none is active
          const hasKeyAdded = typeof updates.apiKey === "string" && updates.apiKey.trim().length > 0;
          const nextActiveId =
            !state.activeProviderId && hasKeyAdded ? id : state.activeProviderId;

          return {
            providers: updatedProviders.map((p) => ({
              ...p,
              isActive: p.id === nextActiveId,
            })),
            activeProviderId: nextActiveId,
          };
        });
      },

      setActiveProvider: (id: string | null) => {
        set((state) => ({
          activeProviderId: id,
          providers: state.providers.map((p) => ({
            ...p,
            isActive: p.id === id,
          })),
        }));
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
        if (!provider || !provider.apiKey.trim()) {
          return { success: false, error: "No API key configured" };
        }
        return testAIProviderConnection(provider);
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

export const selectProviders = (state: AIState) => state.providers;
export const selectActiveProvider = (state: AIState) =>
  state.providers.find((p) => p.id === state.activeProviderId) || null;
