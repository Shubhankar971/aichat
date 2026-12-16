
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 60
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  passwordHash: {
    type: String,
    required: true,
    select: false
  },
  about: {
    type: String,
    default: "",
    maxlength: 160
  },
  avatarUrl: {
    type: String,
    default: ""
  },
  lastSeenAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
