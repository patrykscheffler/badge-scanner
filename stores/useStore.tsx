import create from "zustand";
import { persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface AppState {
  theme: null | "dark" | "light";
  connected: boolean;
  socket: SocketIOClient.Socket | null;
  isScanning: boolean;
  device?: {
    name: string | null;
    description?: string;
  } | null;
  event?: {
    name: string;
    main_color?: string;
    font_color?: string;
  } | null;
  database?: {
    lastUpdate?: Date;
    badges?: number; 
  },
  setIsScanning: (value: boolean) => void;
  setDeviceName: (value: string | null) => void;
  setTheme: (value: null | "light" | "dark") => void;
}

const useStore = create<AppState>()(
  persist(
    (set) => ({
      isScanning: false,
      connected: false,
      socket: null,
      device: null,
      event: null,
      theme: null,
      setIsScanning: (value) => set({ isScanning: value }),
      setDeviceName: (value) => set({ device: { name: value } }),
      setTheme: (value) => set({ theme: value }),
    }),
    {
      name: "app-storage",
      getStorage: () => AsyncStorage,
      partialize: (state) => ({
        device: state.device,
        event: state.event,
        theme: state.theme,
        database: state.database,
      })
    }
  )
);

export default useStore;
