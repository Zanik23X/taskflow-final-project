"use client";

import { useState } from "react";

export default function ProjectForm({ onCreate }) {
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    const form = new FormData(formElement);
    await onCreate({
      title: form.get("title"),
      description: form.get("description"),
      status: form.get("status"),
      dueDate: form.get("dueDate"),
      tagNames: String(form.get("tagNames") || "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
    });
    formElement.reset();
    setBusy(false);
  }

  return (
    <form className="form card" onSubmit={submit}>
      <label className="field"><span>Title</span><input name="title" required minLength={3} /></label>
      <label className="field"><span>Description</span><textarea name="description" required /></label>
      <label className="field">
        <span>Status</span>
        <select name="status" defaultValue="planning">
          <option value="planning">Planning</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="done">Done</option>
        </select>
      </label>
      <label className="field"><span>Due date</span><input name="dueDate" type="date" required /></label>
      <label className="field"><span>Tags</span><input name="tagNames" placeholder="design, api, urgent" /></label>
      <button className="btn" disabled={busy}>{busy ? "Saving..." : "Create project"}</button>
    </form>
  );
}
