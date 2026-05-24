import { io } from "socket.io-client";

let socketInstance = null;

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

export const initializeSocket = (token, userId) => {
  if (socketInstance?.connected) {
    console.log("ℹ️ Socket already connected");
    return socketInstance;
  }

  console.log("🔌 Initializing Socket.IO connection...");
  
  socketInstance = io(SOCKET_URL, {
    auth: { token },
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  });

  socketInstance.on("connect", () => {
    console.log("✅ Socket connected. Socket ID:", socketInstance.id);
    socketInstance.emit("user_online", userId);
    socketInstance.emit("join_notifications", userId);
  });

  socketInstance.on("connect_error", (error) => {
    console.error("❌ Socket connection error:", error);
  });

  socketInstance.on("disconnect", () => {
    console.log("🔌 Socket disconnected");
  });

  socketInstance.on("error", (error) => {
    console.error("❌ Socket error:", error);
  });

  return socketInstance;
};

export const getSocket = () => {
  return socketInstance;
};

export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};
