import AsyncStorage from "@react-native-async-storage/async-storage";
import io from "socket.io-client";

import useStore from "../stores/useStore";

export const initSocket = (): SocketIOClient.Socket =>
  io("http://192.168.50.61:3000/scanner", {
    transports: ["websocket"],
  });

export const initListeners = (socket: SocketIOClient.Socket) => {
  socket.on("connect", async () => {
    useStore.setState({ connected: true, socket });

    const deviceName = await AsyncStorage.getItem("device_name");
    useStore.setState({ device: { name: deviceName } });

    socket.emit("introduce", deviceName);
  });

  socket.on("connect_error", (err: Error) => {
    useStore.setState({ connected: false, socket: null });
    // console.error(`connect_error due to ${err.message}`, err);
  });

  socket.on("set_device", async (device: any) => {
    await AsyncStorage.setItem("device_name", device?.name || "");
    useStore.setState({ device: { name: device?.name } });
  });
};
