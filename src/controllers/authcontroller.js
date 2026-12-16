
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

function tokenFor(user) {
  return jwt.sign(
    { sub: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function publicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    about: user.about,
    avatarUrl: user.avatarUrl,
    lastSeenAt: user.lastSeenAt
  };
}

export async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() ||
        !password || password.length < 8) {
      return res.status(400).json({
        message: "Valid name, email and password required"
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash: await bcrypt.hash(password, 12)
    });

    res.status(201).json({
      token: tokenFor(user),
      user: publicUser(user)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }
    throw error;
  }
}

export async function login(req, res) {
  const user = await User.findOne({
    email: String(req.body.email || "").toLowerCase()
  }).select("+passwordHash");

  if (!user ||
      !(await bcrypt.compare(
        req.body.password || "",
        user.passwordHash
      ))) {
    return res.status(401).json({
      message: "Invalid credentials"
    });
  }

  res.json({
    token: tokenFor(user),
    user: publicUser(user)
  });
}
