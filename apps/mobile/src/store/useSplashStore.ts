import { create } from "zustand";

export const useSplashStore = create<{
  visible: boolean;
  show: () => void;
  hide: () => void;
}>((set) => ({
  visible: true,
  show: () => set({ visible: true }),
  hide: () => set({ visible: false }),
}));
