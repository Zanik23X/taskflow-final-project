"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "../../components/Nav";
import Protected from "../../components/Protected";
import { api } from "../../lib/api";

export default function DashboardPage() {
  const [projects, setProjects] = useState([]);
  const [summary, setSummary] = useState({
    totalProjects: 0,
    totalTasks: 0,
    statusCounts: { todo: 0, doing: 0, review: 0, done: 0 }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/api/projects/summary/overview")
      .then((data) => {
        setProjects(data.projects);
        setSummary(data.summary);
      })
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    ["Projects", summary.totalProjects],
    ["Tasks", summary.totalTasks],
    ["In progress", summary.statusCounts.doing + summary.statusCounts.review],
    ["Done", summary.statusCounts.done]
  ];

  return (
    <Protected>
      <div className="shell">
        <Nav />
        <main className="main">
          <div className="toolbar">
            <div>
              <h1 className="page-title">Dashboard</h1>
              <p className="muted">Your active workspaces and live collaboration entry points.</p>
            </div>
            <Link className="btn" href="/projects">Manage projects</Link>
          </div>
          <section className="dashboard-layout">
            <aside className="dashboard-sidebar card">
              <h2>Workspace summary</h2>
              <div className="summary-grid">
                {cards.map(([label, value]) => (
                  <div className="summary-tile" key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <div className="status-list">
                {Object.entries(summary.statusCounts).map(([status, count]) => (
                  <p key={status}><span>{status}</span><strong>{count}</strong></p>
                ))}
              </div>
            </aside>
            <div className="grid">
              {loading && <article className="card">Loading projects...</article>}
              {!loading && projects.length === 0 && <article className="card">No projects yet.</article>}
              {projects.slice(0, 6).map((project) => (
                <Link className="card project-card" href={`/projects/${project._id}`} key={project._id}>
                  <h2>{project.title}</h2>
                  <p className="muted">{project.description}</p>
                  <span className="pill">{project.status}</span>
                  <div className="task-mini-counts">
                    {["todo", "doing", "review", "done"].map((status) => (
                      <span key={status}>{status}: {project.taskCounts?.[status] || 0}</span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </main>
      </div>
    </Protected>
  );
}
