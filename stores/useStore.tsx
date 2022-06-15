import create from "zustand";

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
  } | null;
  setIsScanning: (value: boolean) => void;
  setDeviceName: (value: string | null) => void;
  setTheme: (value: null | "light" | "dark") => void;
}

const useStore = create<AppState>()((set) => ({
  connected: false,
  socket: null,
  isScanning: false,
  deviceName: null,
  deviceDescription: null,
  device: null,
  event: null,
  theme: "dark",
  setIsScanning: (value) => set({ isScanning: value }),
  setDeviceName: (value) => set({ device: { name: value } }),
  setTheme: (value) => set({ theme: value }),
}));

export default useStore;
