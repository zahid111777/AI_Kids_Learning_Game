"use client";
import { create } from "zustand";
import api from "@/lib/api";

interface GameState {
  games: any[];
  currentGame: any | null;
  loading: boolean;
  fetchGames: () => Promise<void>;
  fetchGame: (id: number) => Promise<void>;
  generateGame: (data: any) => Promise<any>;
  deleteGame: (id: number) => Promise<void>;
}

export const useGame = create<GameState>((set, get) => ({
  games: [],
  currentGame: null,
  loading: false,
  fetchGames: async () => {
    set({ loading: true });
    const res = await api.get("/games");
    set({ games: res.data, loading: false });
  },
  fetchGame: async (id: number) => {
    set({ loading: true });
    const res = await api.get(`/games/${id}`);
    set({ currentGame: res.data, loading: false });
  },
  generateGame: async (data: any) => {
    set({ loading: true });
    const res = await api.post("/games/generate", data);
    set({ loading: false });
    return res.data;
  },
  deleteGame: async (id: number) => {
    await api.delete(`/games/${id}`);
    set({ games: get().games.filter((g) => g.id !== id) });
  },
}));
