
import "dotenv/config";
import express from "express";
import http from "http";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import fs from "fs";
import { Server } from "socket.io";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import { configureSocket } from "./sockets/chatSocket.js";

if (!process.env.JWT_SECRET || !process.env.MONGODB_URI) {
  throw new Error("Missing environment variables");
}

fs.mkdirSync("uploads", { recursive: true });

await mongoose.connect(process.env.MONGODB_URI);

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN,
    credentials: true
  }
});

app.set("io", io);

app.use(helmet({
  crossOriginResourcePolicy: {
    policy: "cross-origin"
  }
}));

app.use(cors({
  origin: process.env.CLIENT_ORIGIN
}));

app.use(express.json({ limit: "1mb" }));

app.use("/uploads", express.static("uploads"));

app.get("/api/health", (req, res) => {
  res.json({ status: "OK" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/messages", messageRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(400).json({
    message: err.message || "Server error"
  });
});

configureSocket(io);

server.listen(process.env.PORT || 4000, () => {
  console.log("Server running on port 4000 - server.js:70");
});
