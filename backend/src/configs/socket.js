import { Server } from "socket.io";
import { setUserOfflineService, setUserOnlineService } from "../services/userService.js";
let io;
const setupSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CORS_ORIGIN,
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    socket.on("disconnect", async () => {
      if (socket.userId) {
        await setUserOfflineService(socket.userId);
      }
    });

    // User online
    socket.on("setUserOnline", async (userId) => {
      if (!userId) return;
      socket.userId = String(userId);
      socket.join(`user:${userId}`);
      await setUserOnlineService(userId);
    });

    // Join chat
    socket.on("joinChat", (chatId) => {
      if (!chatId) return;
      socket.join(`chat:${chatId}`);
    });

    // Leave chat
    socket.on("leaveChat", (chatId) => {
      if (!chatId) return;
      socket.leave(`chat:${chatId}`);
    });

    // Typing
    socket.on("typing", ({ chatId, userName }) => {
      if (!chatId || !socket.userId) return;
      socket.to(`chat:${chatId}`).emit("userTyping", {
        chatId,
        userId: socket.userId,
        userName: userName || "",
      });
    });

    // Stop typing
    socket.on("stopTyping", ({ chatId }) => {
      if (!chatId || !socket.userId) return;
      socket.to(`chat:${chatId}`).emit("userStopTyping", {
        chatId,
        userId: socket.userId,
      });
    });
  });

  return io;
};

export {
  setupSocket,
  io,
};