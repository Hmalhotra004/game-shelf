import { logger } from "@/lib/logger";
import type { TypedSocket } from "@/socket";

export const handleConnection = async (socket: TypedSocket) => {
  const userId = socket.data.user?.id;

  if (userId) {
    await socket.join(`user:${userId}`);
  }

  logger.info({ socketId: socket.id, userId: userId }, "User connected");

  // 🔥 Plug feature modules
  //  syncHandler(socket);
  //  notificationHandler(socket);

  socket.on("disconnect", () => {
    logger.info({ socketId: socket.id, userId: userId }, "User disconnected");
  });
};
