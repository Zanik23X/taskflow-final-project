import express from "express";
import Project from "../models/Project.js";
import Tag from "../models/Tag.js";
import Task from "../models/Task.js";
import { requireAuth } from "../middleware/auth.js";
import { isProjectMember, normalizeTagName } from "../utils/validators.js";

const router = express.Router();
router.use(requireAuth);

async function syncTags(tagNames, userId) {
  if (!Array.isArray(tagNames)) return [];
  const tagIds = [];

  for (const rawName of tagNames) {
    const name = normalizeTagName(rawName);
    if (!name) continue;

    const tag = await Tag.findOneAndUpdate(
      { name },
      {
        $setOnInsert: {
          name,
          color: "#276ef1",
          description: "Project label",
          createdBy: userId
        },
        $inc: { usageCount: 1 }
      },
      { upsert: true, new: true }
    );
    tagIds.push(tag._id);
  }

  return tagIds;
}

router.get("/", async (req, res, next) => {
  try {
    const { q = "", status = "" } = req.query;
    const filter = {
      $or: [{ owner: req.user._id }, { members: req.user._id }]
    };

    if (status) filter.status = status;
    if (q) filter.$text = { $search: q };

    const projects = await Project.find(filter)
      .populate("owner", "name email avatarUrl")
      .populate("members", "name email avatarUrl")
      .populate("tags")
      .sort({ updatedAt: -1 });

    res.json({ projects });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { title, description, status, dueDate, coverUrl, tagNames = [], members = [] } = req.body;
    const tags = await syncTags(tagNames, req.user._id);
    const project = await Project.create({
      title,
      description,
      status,
      dueDate,
      coverUrl,
      tags,
      owner: req.user._id,
      members
    });

    res.status(201).json({ project: await project.populate(["owner", "members", "tags"]) });
  } catch (error) {
    next(error);
  }
});

router.get("/summary/overview", async (req, res, next) => {
  try {
    const projects = await Project.find({
      $or: [{ owner: req.user._id }, { members: req.user._id }]
    })
      .populate("tags")
      .sort({ updatedAt: -1 });

    const projectIds = projects.map((project) => project._id);
    const tasks = await Task.find({ project: { $in: projectIds } }).select("project status");
    const statusCounts = { todo: 0, doing: 0, review: 0, done: 0 };
    const perProject = new Map();

    for (const task of tasks) {
      statusCounts[task.status] += 1;
      const key = task.project.toString();
      const current = perProject.get(key) || { todo: 0, doing: 0, review: 0, done: 0, total: 0 };
      current[task.status] += 1;
      current.total += 1;
      perProject.set(key, current);
    }

    res.json({
      summary: {
        totalProjects: projects.length,
        totalTasks: tasks.length,
        statusCounts
      },
      projects: projects.map((project) => ({
        ...project.toObject(),
        taskCounts: perProject.get(project._id.toString()) || { todo: 0, doing: 0, review: 0, done: 0, total: 0 }
      }))
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("owner", "name email avatarUrl")
      .populate("members", "name email avatarUrl")
      .populate("tags");

    if (!project || !isProjectMember(project, req.user._id)) {
      return res.status(404).json({ message: "Project not found" });
    }

    const tasks = await Task.find({ project: project._id }).populate("assignee", "name avatarUrl");
    res.json({ project, tasks });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project || project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the owner can update this project" });
    }

    const allowed = ["title", "description", "status", "dueDate", "coverUrl", "members"];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) project[field] = req.body[field];
    });
    if (req.body.tagNames) project.tags = await syncTags(req.body.tagNames, req.user._id);

    await project.save();
    res.json({ project: await project.populate(["owner", "members", "tags"]) });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
