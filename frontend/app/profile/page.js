"use client";

import { useState } from "react";
import Nav from "../../components/Nav";
import Protected from "../../components/Protected";
import { AvatarUpload } from "../../components/UploadControls";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setMessage("");

    try {
      const data = await api("/api/auth/me", {
        method: "PATCH",
        body: JSON.stringify({ name: form.get("name"), bio: form.get("bio") })
      });
      setUser(data.user);
      setMessage("Profile saved");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Protected>
      <div className="shell">
        <Nav />
        <main className="main">
          <h1 className="page-title">Profile</h1>
          <section className="profile-layout">
            <aside className="card profile-card">
              {user?.avatarUrl ? (
                <img className="avatar avatar-large" src={user.avatarUrl} alt={`${user.name} avatar`} />
              ) : (
                <div className="avatar avatar-large avatar-placeholder" aria-label="No avatar">
                  {user?.name?.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div>
                <h2>{user?.name}</h2>
                <p className="muted">{user?.email}</p>
              </div>
              <div className="upload-panel">
                <AvatarUpload
                  onUploaded={(url, uploadError) => {
                    setError("");
                    setMessage("");

                    if (uploadError) {
                      setError(uploadError);
                      return;
                    }

                    setUser({ ...user, avatarUrl: url });
                    setMessage("Avatar uploaded");
                  }}
                />
              </div>
            </aside>
            <form className="form card" onSubmit={submit}>
              <label className="field"><span>Name</span><input name="name" defaultValue={user?.name} required /></label>
              <label className="field">
                <span>Bio</span>
                <textarea name="bio" defaultValue={user?.bio} maxLength={240} />
              </label>
              <p className="muted">Bio can be up to 240 characters.</p>
              {error && <p className="error">{error}</p>}
              {message && <p className="muted">{message}</p>}
              <button className="btn">Save profile</button>
            </form>
          </section>
        </main>
      </div>
    </Protected>
  );
}
