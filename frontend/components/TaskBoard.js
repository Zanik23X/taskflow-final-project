"use client";

import { useState } from "react";
import { api } from "../lib/api";
import { ProjectAssetUpload } from "./UploadControls";

const columns = ["todo", "doing", "review", "done"];

export default function TaskBoard({ projectId, tasks, onChange }) {
  const [creating, setCreating] = useState(false);
  const [busyTask, setBusyTask] = useState("");

  async function createTask(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setCreating(true);
    try {
      await api("/api/tasks", {
        method: "POST",
        body: JSON.stringify({
          project: projectId,
          title: form.get("title"),
          details: form.get("details"),
          priority: form.get("priority"),
          dueDate: form.get("dueDate")
        })
      });
      formElement.reset();
      await onChange();
    } finally {
      setCreating(false);
    }
  }

  async function updateTask(task, status) {
    setBusyTask(task._id);
    try {
      await api(`/api/tasks/${task._id}`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      await onChange();
    } finally {
      setBusyTask("");
    }
  }

  async function deleteTask(task) {
    setBusyTask(task._id);
    try {
      await api(`/api/tasks/${task._id}`, { method: "DELETE" });
      await onChange();
    } finally {
      setBusyTask("");
    }
  }

  return (
    <section className="task-board-panel">
      <form className="form card task-form" onSubmit={createTask}>
        <div>
          <h2>Add task</h2>
          <p className="muted">Create a work item for this project.</p>
        </div>
        <label className="field"><span>Task title</span><input name="title" required minLength={3} /></label>
        <label className="field"><span>Details</span><textarea name="details" /></label>
        <label className="field">
          <span>Priority</span>
          <select name="priority" defaultValue="medium">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>
        <label className="field"><span>Due date</span><input name="dueDate" type="date" required /></label>
        <button className="btn" disabled={creating}>{creating ? "Adding..." : "Add task"}</button>
      </form>

      <div className="kanban" aria-label="Task board">
        {columns.map((column) => (
          <div className="column" key={column}>
            <h3>{column}<span>{tasks.filter((task) => task.status === column).length}</span></h3>
            {tasks.filter((task) => task.status === column).length === 0 && (
              <p className="muted empty-column">No tasks</p>
            )}
            {tasks.filter((task) => task.status === column).map((task) => (
              <article className="card" key={task._id}>
                <strong>{task.title}</strong>
                <p className="muted">{task.details || "No details"}</p>
                <span className="pill">{task.priority}</span>
                {task.attachmentUrl && (
                  <a className="attachment-link" href={task.attachmentUrl} target="_blank" rel="noreferrer">
                    View attachment
                  </a>
                )}
                <label className="field">
                  <span>Status</span>
                  <select value={task.status} disabled={busyTask === task._id} onChange={(event) => updateTask(task, event.target.value)}>
                    {columns.map((option) => <option key={option}>{option}</option>)}
                  </select>
                </label>
                <div className="task-actions">
                  <ProjectAssetUpload projectId={projectId} taskId={task._id} onUploaded={onChange} label="Attach file" />
                  <button className="btn secondary" disabled={busyTask === task._id} onClick={() => deleteTask(task)}>
                    {busyTask === task._id ? "Working..." : "Delete"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
