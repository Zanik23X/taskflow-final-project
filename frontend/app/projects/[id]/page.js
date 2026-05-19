"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import LiveProjectRoom from "../../../components/LiveProjectRoom";
import Nav from "../../../components/Nav";
import ProjectEditor from "../../../components/ProjectEditor";
import Protected from "../../../components/Protected";
import TaskBoard from "../../../components/TaskBoard";
import { ProjectAssetUpload } from "../../../components/UploadControls";
import { api } from "../../../lib/api";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");

    try {
      const data = await api(`/api/projects/${id}`);
      setProject(data.project);
      setTasks(data.tasks);
    } catch (err) {
      setProject(null);
      setTasks([]);
      setError(err.message || "Project not found");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (id) load();
  }, [id]);

  if (loading && !project) {
    return (
      <Protected>
        <Nav />
        <main className="main">Loading...</main>
      </Protected>
    );
  }

  if (error && !project) {
    return (
      <Protected>
        <div className="shell">
          <Nav />
          <main className="main">
            <section className="card empty-state">
              <h1>Project not found</h1>
              <p className="muted">
                This project may have been deleted, or your account does not have access to it.
              </p>
              <Link className="btn" href="/projects">Back to projects</Link>
            </section>
          </main>
        </div>
      </Protected>
    );
  }

  return (
    <Protected>
      <div className="shell">
        <Nav />
        <main className="main">
          <section className="project-hero card">
            <div className="project-hero-copy">
              <h1 className="page-title">{project.title}</h1>
              <p className="muted">{project.description}</p>
              <div>
                <span className="pill">{project.status}</span>
                {project.tags?.map((tag) => <span className="pill" key={tag._id}>{tag.name}</span>)}
              </div>
            </div>
            <div className="project-cover-panel">
              {project.coverUrl ? (
                <img className="project-cover compact" src={project.coverUrl} alt="" />
              ) : (
                <div className="cover-placeholder">Cover</div>
              )}
              <div className="upload-panel slim">
                <ProjectAssetUpload projectId={project._id} onUploaded={load} label="Upload cover" />
              </div>
            </div>
          </section>

          <section className="project-workspace">
            <ProjectEditor project={project} onSaved={load} />
            <TaskBoard projectId={project._id} tasks={tasks} onChange={load} />
          </section>
          <LiveProjectRoom projectId={project._id} />
        </main>
      </div>
    </Protected>
  );
}
