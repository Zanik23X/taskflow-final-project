import express from "express";
import Message from "../models/Message.js";
import Project from "../models/Project.js";
import { requireAuth } from "../middleware/auth.js";
import { isProjectMember } from "../utils/validators.js";

const router = express.Router();
router.use(requireAuth);

router.get("/projects/:projectId", async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project || !isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: "Project access denied" });
    }

    const messages = await Message.find({ project: project._id })
      .populate("sender", "name email avatarUrl")
      .sort({ createdAt: 1 })
      .limit(80);

    res.json({ messages });
  } catch (error) {
    next(error);
  }
});

export default router;
