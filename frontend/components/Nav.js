"use client";

import Link from "next/link";
import { useAuth } from "../context/AuthContext";

export default function Nav() {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <Link className="brand" href="/">
        TaskFlow
      </Link>
      <nav className="nav">
        {user ? (
          <>
            <Link className="secondary" href="/dashboard">Dashboard</Link>
            <Link className="secondary" href="/projects">Projects</Link>
            <Link className="secondary" href="/profile">Profile</Link>
            <Link className="user-chip" href="/profile" aria-label="Open profile">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt="" />
              ) : (
                <span>{user.name?.slice(0, 1).toUpperCase()}</span>
              )}
              <strong>{user.name}</strong>
            </Link>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link className="secondary" href="/login">Login</Link>
            <Link href="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}
