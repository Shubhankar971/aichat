
import Chat from "../models/Chat.js";
import Message from "../models/Message.js";

function formatMessage(message) {
  return {
    _id: String(message._id),
    chatId: String(message.chat),
    text: message.text,
    createdAt: message.createdAt,
    sender: {
      _id: String(message.sender._id),
      name: message.sender.name,
      avatarUrl: message.sender.avatarUrl
    }
  };
}

// A1: Cursor-based pagination
export async function getMessages(req, res) {
  const chat = await Chat.findOne({
    _id: req.params.chatId,
    members: req.user._id
  });

  if (!chat) {
    return res.status(404).json({
      message: "Chat not found"
    });
  }

  const limit = Math.min(
    Math.max(Number(req.query.limit) || 50, 1),
    100
  );

  const before = req.query.before
    ? new Date(req.query.before)
    : null;

  if (before && Number.isNaN(before.getTime())) {
    return res.status(400).json({
      message: "Invalid cursor"
    });
  }

  const filter = { chat: chat._id };

  if (before) {
    filter.createdAt = { $lt: before };
  }

  const docs = await Message.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit + 1)
    .populate("sender", "name avatarUrl");

  const hasMore = docs.length > limit;

  const messages = docs
    .slice(0, limit)
    .reverse()
    .map(formatMessage);

  res.json({ messages, hasMore });
}

// Send message
export async function sendMessage(req, res) {
  const chat = await Chat.findOne({
    _id: req.params.chatId,
    members: req.user._id
  });

  if (!chat) {
    return res.status(404).json({
      message: "Chat not found"
    });
  }

  const text = String(req.body.text || "").trim();

  if (!text || text.length > 5000) {
    return res.status(400).json({
      message: "Message must be 1-5000 characters"
    });
  }

  const message = await Message.create({
    chat: chat._id,
    sender: req.user._id,
    text
  });

  await message.populate("sender", "name avatarUrl");

  chat.updatedAt = message.createdAt;
  await chat.save();

  const result = formatMessage(message);

  req.app.get("io")
    .to(String(chat._id))
    .emit("message:new", result);

  res.status(201).json({ message: result });
}
