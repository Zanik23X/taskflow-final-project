import express from "express";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import Upload from "../models/Upload.js";
import { requireAuth } from "../middleware/auth.js";
import { isProjectMember } from "../utils/validators.js";

const router = express.Router();
router.use(requireAuth);

router.post("/", async (req, res, next) => {
  try {
    const { url, key, type, mimeType, size, project, task } = req.body;
    let authorized = type === "avatar";

    if (project) {
      const foundProject = await Project.findById(project);
      authorized = foundProject && isProjectMember(foundProject, req.user._id);
    }

    if (task) {
      const foundTask = await Task.findById(task).populate("project");
      authorized = foundTask && isProjectMember(foundTask.project, req.user._id);
    }

    if (!authorized) {
      return res.status(403).json({ message: "Upload target is not accessible" });
    }

    const upload = await Upload.create({
      url,
      key,
      type,
      mimeType,
      size,
      owner: req.user._id,
      project,
      task
    });

    if (type === "avatar") {
      req.user.avatarUrl = url;
      await req.user.save();
    }

    if (type === "project-cover" && project) {
      await Project.findByIdAndUpdate(project, { coverUrl: url });
    }

    if (type === "task-attachment" && task) {
      await Task.findByIdAndUpdate(task, { attachmentUrl: url });
    }

    res.status(201).json({ upload });
  } catch (error) {
    next(error);
  }
});

export default router;
