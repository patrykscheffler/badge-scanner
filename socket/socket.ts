import io from "socket.io-client";

import useStore from "../stores/useStore";

export const initSocket = (): SocketIOClient.Socket =>
  io("https://panel.identi.pl", {
    transports: ["websocket"],
  });

export const initListeners = (socket: SocketIOClient.Socket) => {
  socket.on("connect", () => {
    useStore.setState({ connected: true });
    console.log("connected to socket server2");
  });

  socket.on("error", (error) => {
    console.log(error);
  });

  socket.on("connect_error", (err) => {
    console.error(`connect_error due to ${err.message}`, err);
  });
};
