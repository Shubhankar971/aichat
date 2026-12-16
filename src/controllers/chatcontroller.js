
import Chat from "../models/Chat.js";
import User from "../models/User.js";

const publicUser = u => ({
  _id: String(u._id),
  name: u.name,
  email: u.email,
  about: u.about,
  avatarUrl: u.avatarUrl,
  lastSeenAt: u.lastSeenAt
});

export async function listChats(req, res) {
  const chats = await Chat.find({
    members: req.user._id
  })
    .sort({ updatedAt: -1 })
    .populate("members");

  res.json({
    chats: chats.map(c => ({
      _id: String(c._id),
      members: c.members.map(publicUser)
    }))
  });
}

export async function createChat(req, res) {
  const other = await User.findById(req.body.userId);

  if (!other || String(other._id) === String(req.user._id)) {
    return res.status(400).json({
      message: "Invalid user"
    });
  }

  let chat = await Chat.findOne({
    members: {
      $all: [req.user._id, other._id],
      $size: 2
    }
  });

  if (!chat) {
    chat = await Chat.create({
      members: [req.user._id, other._id]
    });
  }

  await chat.populate("members");

  res.json({
    chat: {
      _id: String(chat._id),
      members: chat.members.map(publicUser)
    }
  });
}
