"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Nav from "../../components/Nav";
import { useAuth } from "../../context/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await register({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password")
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="shell">
      <Nav />
      <main className="main">
        <h1 className="page-title">Register</h1>
        <form className="form card" onSubmit={submit}>
          <label className="field"><span>Name</span><input name="name" required minLength={2} /></label>
          <label className="field"><span>Email</span><input name="email" type="email" required /></label>
          <label className="field"><span>Password</span><input name="password" type="password" required minLength={6} /></label>
          {error && <p className="error">{error}</p>}
          <button className="btn">Create account</button>
        </form>
      </main>
    </div>
  );
}
