
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  chat: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Chat",
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  text: {
    type: String,
    required: true,
    trim: true,
    maxlength: 5000
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

messageSchema.index({
  chat: 1,
  createdAt: -1,
  _id: -1
});

export default mongoose.model("Message", messageSchema);
