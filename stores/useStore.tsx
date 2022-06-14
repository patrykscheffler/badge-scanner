import create from "zustand";
import { devtools, persist } from "zustand/middleware";

interface AppState {
  connected: boolean;
  socket: SocketIOClient.Socket | null;
  isScanning: boolean;
  setIsScanning: (value: boolean) => void;
}

const useStore = create<AppState>()((set) => ({
  connected: false,
  socket: null,
  isScanning: true,
  setIsScanning: (value) => set({ isScanning: value }),
  
}));

export default useStore;
