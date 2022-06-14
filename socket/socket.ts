import io from "socket.io-client";

import useStore from "../stores/useStore";

export const initSocket = (): SocketIOClient.Socket =>
  io("http://192.168.50.61:3000/scanner", {
    transports: ["websocket"],
  });

export const initListeners = (socket: SocketIOClient.Socket) => {
  socket.on("connect", () => {
    useStore.setState({ connected: true, socket });
    console.log("connected to socket server");

    socket.emit("introduce", "test");
  });

  socket.on("connect_error", (err: Error) => {
    useStore.setState({ connected: false, socket: null });
    console.error(`connect_error due to ${err.message}`, err);
  });
};
