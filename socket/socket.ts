import AsyncStorage from "@react-native-async-storage/async-storage";
import io from "socket.io-client";

import { clearUsers, updateUsers, updateScripts } from "../database/db";
import useStore from "../stores/useStore";
import { ScriptFromApi, UserFromApi } from "../types/api";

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

    socket.emit("introduce", "scanner", deviceName);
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
      clearUsers();
    }
    await AsyncStorage.setItem("device_name", device?.name || "");
    useStore.setState({
      device: { name: device?.name, description: device?.description },
      event: device?.event,
    });
  });

  socket.on("invalidate_scripts", async (data: ScriptFromApi[]) => {
    console.info("invalidating scripts", data?.length);

    await updateScripts(data);

    socket.emit("invalidated_scripts", deviceName);
  });

  socket.on("invalidate_users", async (data: UserFromApi[]) => {
    console.info("invalidating users", data?.length);

    await updateUsers(data);

    socket.emit("invalidated_users", deviceName);
  });

  socket.on("script_file", async (file: any, callback: any) => {
    console.info("receiving script file", file?.name);

    callback?.({ status: "ok" });
  });

  socket.on("database", (database: any) => {
    updateUsers(database);
  });
};
