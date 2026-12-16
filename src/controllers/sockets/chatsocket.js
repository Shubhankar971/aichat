
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Chat from "../models/Chat.js";

export function configureSocket(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      const payload = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      const user = await User.findById(payload.sub);

      if (!user) {
        return next(new Error("Unauthorized"));
      }

      socket.user = user;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", async socket => {
    const userId = String(socket.user._id);

    socket.join(`user:${userId}`);

    const chats = await Chat.find({
      members: socket.user._id
    });

    chats.forEach(chat => {
      socket.join(String(chat._id));
    });

    await User.findByIdAndUpdate(userId, {
      lastSeenAt: null
    });

    io.emit("presence:update", {
      userId,
      online: true,
      lastSeenAt: null
    });

    socket.on("chat:join", async chatId => {
      const allowed = await Chat.exists({
        _id: chatId,
        members: socket.user._id
      });

      if (allowed) socket.join(String(chatId));
    });

    socket.on("disconnect", async () => {
      const activeSockets = await io
        .in(`user:${userId}`)
        .fetchSockets();

      if (activeSockets.length === 0) {
        const lastSeenAt = new Date();

        await User.findByIdAndUpdate(userId, {
          lastSeenAt
        });

        io.emit("presence:update", {
          userId,
          online: false,
          lastSeenAt
        });
      }
    });
  });
}
