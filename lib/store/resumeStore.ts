"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  Resume,
  Section,
  AppearanceSettings,
  TemplateId,
} from "./types";
import { DEFAULT_APPEARANCE } from "./types";
import { calculateATSScore, type ATSScoreResult } from "../ats";

const STORAGE_KEY = "hirecraft:v1";
const STORAGE_VERSION = 1;

// Generate a unique ID
const generateId = () => crypto.randomUUID?.() || Math.random().toString(36).slice(2);

// Create empty section factories
const createPersonalSection = (): Section => ({
  id: generateId(),
  type: "personal",
  title: "Personal Information",
  visible: true,
  order: 0,
  fullName: "",
  headline: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  portfolio: "",
  otherLinks: [],
});

const createSummarySection = (): Section => ({
  id: generateId(),
  type: "summary",
  title: "Professional Summary",
  visible: true,
  order: 1,
  content: "",
});

const createEducationSection = (): Section => ({
  id: generateId(),
  type: "education",
  title: "Education",
  visible: true,
  order: 2,
  entries: [],
});

const createExperienceSection = (): Section => ({
  id: generateId(),
  type: "experience",
  title: "Experience",
  visible: true,
  order: 3,
  entries: [],
});

const createProjectsSection = (): Section => ({
  id: generateId(),
  type: "projects",
  title: "Projects",
  visible: true,
  order: 4,
  entries: [],
});

const createSkillsSection = (): Section => ({
  id: generateId(),
  type: "skills",
  title: "Skills",
  visible: true,
  order: 5,
  groups: [
    { id: generateId(), name: "Languages", skills: [] },
    { id: generateId(), name: "Frameworks", skills: [] },
    { id: generateId(), name: "Tools", skills: [] },
    { id: generateId(), name: "Soft Skills", skills: [] },
  ],
});

const createCertificationsSection = (): Section => ({
  id: generateId(),
  type: "certifications",
  title: "Certifications",
  visible: true,
  order: 6,
  entries: [],
});

const createAchievementsSection = (): Section => ({
  id: generateId(),
  type: "achievements",
  title: "Achievements & Hackathons",
  visible: true,
  order: 7,
  entries: [],
});

const createLanguagesSection = (): Section => ({
  id: generateId(),
  type: "languages",
  title: "Languages",
  visible: true,
  order: 8,
  entries: [],
});

const createExtracurricularsSection = (): Section => ({
  id: generateId(),
  type: "extracurriculars",
  title: "Extracurriculars",
  visible: true,
  order: 9,
  entries: [],
});

const createDefaultSections = (): Section[] => [
  createPersonalSection(),
  createSummarySection(),
  createEducationSection(),
  createExperienceSection(),
  createProjectsSection(),
  createSkillsSection(),
  createCertificationsSection(),
  createAchievementsSection(),
  createLanguagesSection(),
  createExtracurricularsSection(),
] as const;

const createEmptyResume = (name: string = "Untitled Resume"): Resume => ({
  id: generateId(),
  name,
  templateId: "classic",
  appearance: DEFAULT_APPEARANCE,
  sections: createDefaultSections(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

// Migration function for future schema changes
const migrate = (persistedState: unknown, version: number): unknown => {
  if (version === 0) {
    // v0 to v1 migration - add any new fields with defaults
    const state = persistedState as { state?: { resumes?: Resume[] } };
    if (state.state?.resumes) {
      state.state.resumes = state.state.resumes.map((resume) => ({
        ...resume,
        appearance: {
          ...DEFAULT_APPEARANCE,
          ...resume.appearance,
        } as AppearanceSettings,
        jobDescription: resume.jobDescription || "",
        atsScore: resume.atsScore || 0,
        atsBreakdown: resume.atsBreakdown || {},
      }));
    }
    return state;
  }
  return persistedState;
};

interface ResumeState {
  resumes: Resume[];
  activeResumeId: string | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  createResume: (name?: string, useSampleData?: boolean) => string;
  deleteResume: (id: string) => void;
  duplicateResume: (id: string) => string;
  renameResume: (id: string, name: string) => void;
  setActiveResume: (id: string | null) => void;
  getActiveResume: () => Resume | null;
  updateResume: (id: string, updates: Partial<Resume>) => void;
  updateSection: (resumeId: string, sectionId: string, updates: Partial<Section>) => void;
  addSection: (resumeId: string, section: Section) => void;
  removeSection: (resumeId: string, sectionId: string) => void;
  reorderSections: (resumeId: string, sectionIds: string[]) => void;
  updateAppearance: (resumeId: string, appearance: Partial<AppearanceSettings>) => void;
  setTemplate: (resumeId: string, templateId: TemplateId) => void;
  setJobDescription: (resumeId: string, jd: string) => void;
  setATSScore: (resumeId: string, score: number, breakdown: Record<string, number>) => void;
  calculateATSScore: (resumeId: string) => ATSScoreResult | null;
  refreshATSScore: (resumeId: string) => void;
  clearSampleData: (resumeId: string) => void;
  importResumes: (resumes: Resume[]) => void;
}

export const useResumeStore = create<ResumeState>()(
  persist(
    (set, get) => ({
      resumes: [],
      activeResumeId: null,
      isLoading: false,
      error: null,

      createResume: (name = "Untitled Resume", useSampleData = false) => {
        const newResume = createEmptyResume(name);
        if (useSampleData) {
          // Sample data will be applied separately via clearSampleData logic
          // For now, just create empty - sample data is added in the builder
        }
        set((state) => ({
          resumes: [newResume, ...state.resumes],
          activeResumeId: newResume.id,
        }));
        return newResume.id;
      },

      deleteResume: (id: string) => {
        set((state) => ({
          resumes: state.resumes.filter((r) => r.id !== id),
          activeResumeId: state.activeResumeId === id ? null : state.activeResumeId,
        }));
      },

      duplicateResume: (id: string) => {
        const resume = get().resumes.find((r) => r.id === id);
        if (!resume) return "";
        const newResume: Resume = {
          ...resume,
          id: generateId(),
          name: `${resume.name} (Copy)`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({
          resumes: [newResume, ...state.resumes],
          activeResumeId: newResume.id,
        }));
        return newResume.id;
      },

      renameResume: (id: string, name: string) => {
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === id ? { ...r, name, updatedAt: new Date().toISOString() } : r
          ),
        }));
      },

      setActiveResume: (id: string | null) => {
        set({ activeResumeId: id });
      },

      getActiveResume: () => {
        const { resumes, activeResumeId } = get();
        return resumes.find((r) => r.id === activeResumeId) || null;
      },

      updateResume: (id: string, updates: Partial<Resume>) => {
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === id ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r
          ),
        }));
      },

      updateSection: (resumeId: string, sectionId: string, updates: Partial<Section>) => {
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === resumeId
              ? {
                  ...r,
                  sections: r.sections.map((s) =>
                    s.id === sectionId ? { ...s, ...updates } as Section : s
                  ),
                  updatedAt: new Date().toISOString(),
                }
              : r
          ),
        }));
        get().refreshATSScore(resumeId);
      },

      addSection: (resumeId: string, section: Section) => {
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === resumeId
              ? {
                  ...r,
                  sections: [...r.sections, section].sort((a, b) => a.order - b.order) as Section[],
                  updatedAt: new Date().toISOString(),
                }
              : r
          ),
        }));
        get().refreshATSScore(resumeId);
      },

      removeSection: (resumeId: string, sectionId: string) => {
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === resumeId
              ? {
                  ...r,
                  sections: r.sections.filter((s) => s.id !== sectionId),
                  updatedAt: new Date().toISOString(),
                }
              : r
          ),
        }));
        get().refreshATSScore(resumeId);
      },

      reorderSections: (resumeId: string, sectionIds: string[]) => {
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === resumeId
              ? {
                  ...r,
                  sections: sectionIds
                    .map((id, index) => {
                      const section = r.sections.find((s) => s.id === id);
                      return section ? { ...section, order: index } : null;
                    })
                    .filter(Boolean) as Section[],
                  updatedAt: new Date().toISOString(),
                }
              : r
          ),
        }));
        get().refreshATSScore(resumeId);
      },

      updateAppearance: (resumeId: string, appearance: Partial<AppearanceSettings>) => {
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === resumeId
              ? {
                  ...r,
                  appearance: { ...r.appearance, ...appearance },
                  updatedAt: new Date().toISOString(),
                }
              : r
          ),
        }));
        get().refreshATSScore(resumeId);
      },

      setTemplate: (resumeId: string, templateId: TemplateId) => {
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === resumeId
              ? {
                  ...r,
                  templateId,
                  updatedAt: new Date().toISOString(),
                }
              : r
          ),
        }));
        get().refreshATSScore(resumeId);
      },

      setJobDescription: (resumeId: string, jd: string) => {
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === resumeId
              ? {
                  ...r,
                  jobDescription: jd,
                  updatedAt: new Date().toISOString(),
                }
              : r
          ),
        }));
        // Auto-refresh ATS score when job description changes
        get().refreshATSScore(resumeId);
      },

      calculateATSScore: (resumeId: string): ATSScoreResult | null => {
        const resume = get().resumes.find((r) => r.id === resumeId);
        if (!resume) return null;
        return calculateATSScore(resume);
      },

      refreshATSScore: (resumeId: string) => {
        const result = get().calculateATSScore(resumeId);
        if (result) {
          get().setATSScore(resumeId, result.score, result.breakdown.sections);
        }
      },

      setATSScore: (resumeId: string, score: number, breakdown: Record<string, number>) => {
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === resumeId
              ? {
                  ...r,
                  atsScore: score,
                  atsBreakdown: breakdown,
                  updatedAt: new Date().toISOString(),
                }
              : r
          ),
        }));
      },

      clearSampleData: (resumeId: string) => {
        const emptySections = createDefaultSections();
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === resumeId
              ? {
                  ...r,
                  sections: emptySections,
                  updatedAt: new Date().toISOString(),
                }
              : r
          ),
        }));
      },

      importResumes: (resumes: Resume[]) => {
        set({ resumes });
      },
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      migrate,
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isLoading = false;
        }
      },
    }
  )
);

// Selectors
export const selectResumes = (state: ResumeState) => state.resumes;
export const selectActiveResume = (state: ResumeState) =>
  state.resumes.find((r) => r.id === state.activeResumeId) || null;
export const selectResumeById = (id: string) => (state: ResumeState) =>
  state.resumes.find((r) => r.id === id) || null;