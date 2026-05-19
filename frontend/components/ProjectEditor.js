"use client";

import { useState } from "react";
import { api } from "../lib/api";

function toDateInput(value) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

export default function ProjectEditor({ project, onSaved }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setError("");

    try {
      await api(`/api/projects/${project._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: form.get("title"),
          description: form.get("description"),
          status: form.get("status"),
          dueDate: form.get("dueDate"),
          tagNames: String(form.get("tagNames") || "")
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        })
      });
      setOpen(false);
      await onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card project-editor">
      <div className="toolbar compact">
        <div>
          <h2>Project settings</h2>
          <p className="muted">Edit title, status, deadline, and tags.</p>
        </div>
        <button className="btn secondary" type="button" onClick={() => setOpen((value) => !value)}>
          {open ? "Close" : "Edit project"}
        </button>
      </div>

      {open && (
        <form className="form" onSubmit={submit}>
          <label className="field"><span>Title</span><input name="title" defaultValue={project.title} required minLength={3} /></label>
          <label className="field"><span>Description</span><textarea name="description" defaultValue={project.description} required /></label>
          <label className="field">
            <span>Status</span>
            <select name="status" defaultValue={project.status}>
              <option value="planning">Planning</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="done">Done</option>
            </select>
          </label>
          <label className="field"><span>Due date</span><input name="dueDate" type="date" defaultValue={toDateInput(project.dueDate)} required /></label>
          <label className="field"><span>Tags</span><input name="tagNames" defaultValue={project.tags?.map((tag) => tag.name).join(", ")} /></label>
          {error && <p className="error">{error}</p>}
          <button className="btn" disabled={saving}>{saving ? "Saving..." : "Save project"}</button>
        </form>
      )}
    </section>
  );
}
