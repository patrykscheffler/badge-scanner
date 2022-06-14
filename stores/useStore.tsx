import create from "zustand";
import { devtools, persist } from "zustand/middleware";

interface AppState {
  connected: boolean;
  socket: SocketIOClient.Socket | null;
}

const useStore = create<AppState>()((set) => ({
  connected: false,
  socket: null,
}));

export default useStore;