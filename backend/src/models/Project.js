import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3 },
    description: { type: String, required: true, trim: true },
    status: { type: String, enum: ["planning", "active", "paused", "done"], default: "planning" },
    dueDate: { type: Date, required: true },
    coverUrl: { type: String, default: "" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    tags: [{ type: mongoose.Schema.Types.ObjectId, ref: "Tag" }]
  },
  { timestamps: true }
);

projectSchema.index({ title: "text", description: "text" });

export default mongoose.model("Project", projectSchema);
