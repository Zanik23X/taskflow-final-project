import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    body: { type: String, required: true, trim: true, maxlength: 1000 },
    kind: { type: String, enum: ["chat", "system"], default: "chat" },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
  },
  { timestamps: true }
);

export default mongoose.model("Message", messageSchema);
