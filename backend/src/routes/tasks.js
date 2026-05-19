import express from "express";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import { requireAuth } from "../middleware/auth.js";
import { isProjectMember } from "../utils/validators.js";

const router = express.Router();
router.use(requireAuth);

async function findAuthorizedProject(projectId, userId) {
  const project = await Project.findById(projectId);
  if (!project || !isProjectMember(project, userId)) return null;
  return project;
}

router.post("/", async (req, res, next) => {
  try {
    const project = await findAuthorizedProject(req.body.project, req.user._id);
    if (!project) return res.status(403).json({ message: "Project access denied" });

    const task = await Task.create({
      title: req.body.title,
      details: req.body.details,
      status: req.body.status,
      priority: req.body.priority,
      dueDate: req.body.dueDate,
      attachmentUrl: req.body.attachmentUrl,
      assignee: req.body.assignee || req.user._id,
      project: project._id,
      createdBy: req.user._id
    });

    res.status(201).json({ task: await task.populate("assignee", "name avatarUrl") });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const project = await findAuthorizedProject(task.project, req.user._id);
    if (!project) return res.status(403).json({ message: "Project access denied" });

    const canModify =
      task.createdBy.toString() === req.user._id.toString() ||
      project.owner.toString() === req.user._id.toString();
    if (!canModify) return res.status(403).json({ message: "Task access denied" });

    ["title", "details", "status", "priority", "dueDate", "assignee", "attachmentUrl"].forEach((field) => {
      if (req.body[field] !== undefined) task[field] = req.body[field];
    });

    await task.save();
    res.json({ task: await task.populate("assignee", "name avatarUrl") });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const project = await findAuthorizedProject(task.project, req.user._id);
    const canDelete =
      project &&
      (task.createdBy.toString() === req.user._id.toString() ||
        project.owner.toString() === req.user._id.toString());

    if (!canDelete) return res.status(403).json({ message: "Task access denied" });

    await task.deleteOne();
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
