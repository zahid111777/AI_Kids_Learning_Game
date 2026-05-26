"use client";
import { create } from "zustand";
import api from "@/lib/api";

interface ProgressState {
  progress: any | null;
  weakTopics: any[];
  loading: boolean;
  fetchProgress: (childId: number) => Promise<void>;
  fetchWeakTopics: (childId: number) => Promise<void>;
}

export const useProgress = create<ProgressState>((set) => ({
  progress: null,
  weakTopics: [],
  loading: false,
  fetchProgress: async (childId: number) => {
    set({ loading: true });
    const res = await api.get(`/progress/${childId}`);
    set({ progress: res.data, loading: false });
  },
  fetchWeakTopics: async (childId: number) => {
    const res = await api.get(`/progress/${childId}/weak-topics`);
    set({ weakTopics: res.data });
  },
}));
