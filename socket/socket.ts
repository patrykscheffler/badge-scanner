import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import io from "socket.io-client";

import { clearDatase, updateDatabase } from "../database/db";
import useStore from "../stores/useStore";

export const initSocket = (): SocketIOClient.Socket =>
  io(`${Constants.expoConfig?.extra?.apiUrl}/scanner`, {
    transports: ["websocket"],
  });

export const initListeners = (
  socket: SocketIOClient.Socket,
  deviceName: string | null
) => {
  socket.on("connect", async () => {
    useStore.setState({ connected: true, socket });

    socket.emit("introduce", deviceName);
  });

  socket.on("connect_error", (err: Error) => {
    useStore.setState({ connected: false, socket: null });
    // console.error(`connect_error due to ${err.message}`, err);
  });

  socket.on("set_device", async (device: any) => {
    const currentEvent = useStore.getState().event;
    if (currentEvent?.name !== device?.event?.name) {
      clearDatase();
    }
    await AsyncStorage.setItem("device_name", device?.name || "");
    useStore.setState({
      device: { name: device?.name, description: device?.description },
      event: device?.event,
    });
  });

  socket.on("database", (database: any) => {
    updateDatabase(database);
  });
};
