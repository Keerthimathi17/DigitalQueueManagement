import { io } from "socket.io-client";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_BASE_URL.replace(/\/api\/?$/, "");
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
