"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "../../components/Nav";
import ProjectForm from "../../components/ProjectForm";
import Protected from "../../components/Protected";
import { api } from "../../lib/api";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");

  async function load() {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (status) params.set("status", status);
    const data = await api(`/api/projects?${params.toString()}`);
    setProjects(data.projects);
  }

  useEffect(() => {
    load();
  }, []);

  async function createProject(payload) {
    await api("/api/projects", { method: "POST", body: JSON.stringify(payload) });
    await load();
  }

  async function removeProject(projectId) {
    await api(`/api/projects/${projectId}`, { method: "DELETE" });
    await load();
  }

  return (
    <Protected>
      <div className="shell">
        <Nav />
        <main className="main">
          <h1 className="page-title">Projects</h1>
          <div className="toolbar">
            <div className="search">
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" />
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="">All</option>
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="done">Done</option>
              </select>
              <button className="btn" onClick={load}>Filter</button>
            </div>
          </div>
          <div className="grid">
            <ProjectForm onCreate={createProject} />
            {projects.map((project) => (
              <article className="card" key={project._id}>
                {project.coverUrl && <img className="project-cover" src={project.coverUrl} alt="" />}
                <h2><Link href={`/projects/${project._id}`}>{project.title}</Link></h2>
                <p className="muted">{project.description}</p>
                <span className="pill">{project.status}</span>
                {project.tags?.map((tag) => <span className="pill" key={tag._id}>{tag.name}</span>)}
                <button className="btn secondary" onClick={() => removeProject(project._id)}>Delete</button>
              </article>
            ))}
          </div>
        </main>
      </div>
    </Protected>
  );
}
