import AsyncStorage from "@react-native-async-storage/async-storage";
import io from "socket.io-client";

import { clearDatabase, updateDatabase } from "../database/db";
import useStore from "../stores/useStore";

export const initSocket = (): SocketIOClient.Socket =>
  io(process.env.EXPO_PUBLIC_API_URL, {
    path: "/hub/socket.io",
    secure: true,
    rejectUnauthorized: false,
    reconnection: true,
    reconnectionDelay: 500,
    transports: ["websocket"],
    query: {
      auth_token: process.env.EXPO_PUBLIC_TOKEN,
    },
  });

export const initListeners = (
  socket: SocketIOClient.Socket,
  deviceName: string | null
) => {
  socket.on("connect", async () => {
    useStore.setState({ connected: true, socket });

    socket.emit("introduce", deviceName);
  });

  socket.on("error", (err: Error) => {
    console.error(`error due to ${err.message}`, err);
  });

  socket.on("connect_error", (err: Error) => {
    useStore.setState({ connected: false, socket: null });
    console.error(`connect_error due to ${err.message}`, err);
  });

  socket.on("set_device", async (device: any) => {
    const currentEvent = useStore.getState().event;
    if (currentEvent?.name !== device?.event?.name) {
      clearDatabase();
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
