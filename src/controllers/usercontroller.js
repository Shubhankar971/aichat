
import User from "../models/User.js";

function publicUser(user) {
  return {
    _id: String(user._id),
    name: user.name,
    email: user.email,
    about: user.about,
    avatarUrl: user.avatarUrl,
    lastSeenAt: user.lastSeenAt
  };
}

export async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

export async function updateMe(req, res) {
  const { name, about } = req.body;

  if (name !== undefined) {
    if (!name.trim() || name.length > 60) {
      return res.status(400).json({
        message: "Invalid name"
      });
    }
    req.user.name = name.trim();
  }

  if (about !== undefined) {
    if (about.length > 160) {
      return res.status(400).json({
        message: "About is too long"
      });
    }
    req.user.about = about.trim();
  }

  if (req.file) {
    req.user.avatarUrl = `/uploads/${req.file.filename}`;
  }

  await req.user.save();

  const user = publicUser(req.user);

  req.app.get("io").emit("user:updated", user);

  res.json({ user });
}

export async function listUsers(req, res) {
  const users = await User.find({
    _id: { $ne: req.user._id }
  }).sort({ name: 1 }).limit(100);

  res.json({
    users: users.map(publicUser)
  });
}
