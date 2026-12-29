import { ORIGINS } from "@/constants";
import type { Server as HttpServer } from "http";
import type { Socket as BaseSocket } from "socket.io";
import { Server } from "socket.io";
import { socketAuthMiddleware } from "./auth";
import { handleConnection } from "./connection";

import {
  ClientToServerEvents,
  ServerToClientEvents,
} from "@repo/schemas/types/socketEvents";

export interface SocketData {
  user: {
    id: string;
    steamId: string | null | undefined;
    PSNAccountId: string | null | undefined;
    // PSNAccountUserName: string | null | undefined;
  };
}

type InterServerEvents = Record<string, never>;

export type TypedSocket = BaseSocket<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

type TypedServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

let io: TypedServer;

export const initSocket = (server: HttpServer): TypedServer => {
  io = new Server<
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    SocketData
  >(server, {
    cors: {
      origin: ORIGINS,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      credentials: true,
    },
  });

  io.use((socket, next) => {
    socketAuthMiddleware(socket, next).catch(next);
  });
  io.on("connection", (socket) => handleConnection(socket));

  return io;
};

export const getIO = (): TypedServer => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }

  return io;
};
