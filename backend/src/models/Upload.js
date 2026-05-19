import mongoose from "mongoose";

const uploadSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    key: { type: String, required: true },
    type: { type: String, enum: ["avatar", "project-cover", "task-attachment"], required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true, min: 1 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project" },
    task: { type: mongoose.Schema.Types.ObjectId, ref: "Task" }
  },
  { timestamps: true }
);

export default mongoose.model("Upload", uploadSchema);
