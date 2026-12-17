
import { io } from "socket.io-client";
import { API_URL } from "./api";

let socket;

export function connectSocket(token) {
  if (!socket) {
    socket = io(
      API_URL || window.location.origin,
      {
        auth: { token }
      }
    );
  }

  if (!socket.connected) socket.connect();

  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = undefined;
}
