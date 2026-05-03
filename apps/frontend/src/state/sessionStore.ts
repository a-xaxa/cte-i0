import { create } from 'zustand';
import { apiClient } from '../api/apiClient';

export interface Item {
  id: number;
  prompt: string;
  dimension: string;
}

export interface TelemetryPoint {
  t: number;
  x: number;
  y: number;
}

export interface OCEAN {
  extraversion: number;
  agreeableness: number;
  conscientiousness: number;
  emotional_stability: number;
  openness: number;
}

export interface Projections {
  mbti: { type: string; confidence: number };
  disc: { primary: string; confidence: number };
  enneagram: { type: number; confidence: number };
}

export interface SessionResult {
  session_id: number;
  is_paid: boolean;
  scores: OCEAN;
  projections?: Projections;
  extended_analysis?: string;
}

interface SessionState {
  sessionId: number | null;
  currentItem: Item | null;
  isFinished: boolean;
  isLoading: boolean;
  result: SessionResult | null;
  startSession: (clientMeta?: string) => Promise<void>;
  fetchNextItem: () => Promise<void>;
  submitAnswer: (value: number, latencyMs: number, kinematics: TelemetryPoint[]) => Promise<void>;
  fetchResults: () => Promise<void>;
  unlockResults: () => Promise<void>;
}

export const useSessionStore = create<SessionState>((set, get) => ({
  sessionId: null,
  currentItem: null,
  isFinished: false,
  isLoading: false,
  result: null,
  startSession: async (clientMeta) => {
    set({ isLoading: true, isFinished: false, result: null });
    try {
      const data = await apiClient.post('/session/start', { client_meta: clientMeta });
      set({ sessionId: data.session_id, isLoading: false });
      await get().fetchNextItem();
    } catch (error) {
      console.error('Failed to start session:', error);
      set({ isLoading: false });
    }
  },
  fetchNextItem: async () => {
    const { sessionId } = get();
    if (!sessionId) return;
    
    set({ isLoading: true });
    try {
      const data = await apiClient.get(`/session/${sessionId}/next_item`);
      if (data.finished) {
        set({ isFinished: true, currentItem: null, isLoading: false });
        await get().fetchResults();
      } else {
        set({ currentItem: data.item, isLoading: false });
      }
    } catch (error) {
      console.error('Failed to fetch next item:', error);
      set({ isLoading: false });
    }
  },
  submitAnswer: async (value, latencyMs, kinematics) => {
    const { sessionId, currentItem } = get();
    if (!sessionId || !currentItem) return;

    set({ isLoading: true });
    try {
      await apiClient.post('/session/events', {
        session_id: sessionId,
        item_id: currentItem.id,
        answer_value: value,
        latency_ms: Math.round(latencyMs),
        kinematics: kinematics,
      });
      await get().fetchNextItem();
    } catch (error) {
      console.error('Failed to submit answer:', error);
      set({ isLoading: false });
    }
  },
  fetchResults: async () => {
    const { sessionId } = get();
    if (!sessionId) return;
    set({ isLoading: true });
    try {
      const data = await apiClient.get(`/session/${sessionId}/result`);
      set({ result: data, isLoading: false });
    } catch (error) {
      console.error('Failed to fetch results:', error);
      set({ isLoading: false });
    }
  },
  unlockResults: async () => {
    const { sessionId } = get();
    if (!sessionId) return;
    set({ isLoading: true });
    try {
      await apiClient.post('/payments/unlock', { session_id: sessionId });
      await get().fetchResults();
    } catch (error) {
      console.error('Failed to unlock results:', error);
      set({ isLoading: false });
    }
  },
}));
