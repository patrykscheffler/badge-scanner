import create from "zustand";
import { devtools, persist } from "zustand/middleware";

interface AppState {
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
}

const useStore = create<AppState>()((set) => ({
  connected: false,
  socket: null,
  isScanning: true,
  deviceName: null,
  deviceDescription: null,
  device: null,
  event: null,
  setIsScanning: (value) => set({ isScanning: value }),
  setDeviceName: (value) => set({ device: { name: value } }),
}));

export default useStore;
