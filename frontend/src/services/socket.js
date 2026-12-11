import { io } from "socket.io-client";
import { SOCKET_URL } from "../config/runtime";

const queueEvents = [
  "new-token",
  "token-status-updated",
  "queue-updated",
  "token-cancelled"
];

let socket;
let subscribers = 0;

const getSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      withCredentials: true,
      auth: (callback) => callback({
        token: localStorage.getItem("queueflowToken")
      })
    });
    socket.on("connect_error", (error) => {
      console.warn("QueueFlow real-time connection failed:", error.message);
    });
  }
  return socket;
};

export const subscribeToQueueEvents = (handler) => {
  const connection = getSocket();
  queueEvents.forEach((eventName) => connection.on(eventName, handler));
  subscribers += 1;
  if (!connection.connected) connection.connect();

  return () => {
    queueEvents.forEach((eventName) => connection.off(eventName, handler));
    subscribers -= 1;
    if (subscribers === 0) connection.disconnect();
  };
};
