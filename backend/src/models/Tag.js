import mongoose from "mongoose";
import { normalizeTagName } from "../utils/validators.js";

const tagSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    color: { type: String, required: true, default: "#2f80ed" },
    description: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    usageCount: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

tagSchema.pre("validate", function normalize(next) {
  if (this.name) this.name = normalizeTagName(this.name);
  next();
});

export default mongoose.model("Tag", tagSchema);
