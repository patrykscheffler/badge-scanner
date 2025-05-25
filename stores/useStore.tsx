import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Socket } from "socket.io-client";

interface AppState {
  theme: null | "dark" | "light";
  connected: boolean;
  isReady: boolean;
  socket: Socket | null;
  device?: {
    name: string | null;
    description?: string;
  } | null;
  event?: {
    id: number;
    name: string;
    color?: string;
    font_color?: string;
  } | null;
  database?: {
    lastUpdate?: Date;
    users?: number;
    scripts?: number;
  };
  setDeviceName: (value: string | null) => void;
  setTheme: (value: null | "light" | "dark") => void;
}

const useStore = create<AppState>()(
  persist(
    (set) => ({
      connected: false,
      isReady: false,
      socket: null,
      device: null,
      event: null,
      theme: null,
      setDeviceName: (value) => set({ device: { name: value } }),
      setTheme: (value) => set({ theme: value }),
    }),
    {
      name: "app-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        device: state.device,
        event: state.event,
        theme: state.theme,
        database: state.database,
      }),
    }
  )
);

export default useStore;
