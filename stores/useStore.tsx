import create from "zustand";
import { devtools, persist } from "zustand/middleware";

interface AppState {
  connected: boolean;
  setConnected: (connected: boolean) => void;
}

const useStore = create<AppState>()((set) => ({
  connected: false,
  setConnected: (connected) => set((state) => ({ connected })),
}));

export default useStore;