
import mongoose from "mongoose";

const chatSchema = new mongoose.Schema({
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }]
}, { timestamps: true });

chatSchema.index({ members: 1 });

export default mongoose.model("Chat", chatSchema);
