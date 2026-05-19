"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Nav from "../../components/Nav";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await login({ email: form.get("email"), password: form.get("password") });
      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="shell">
      <Nav />
      <main className="main">
        <h1 className="page-title">Login</h1>
        <form className="form card" onSubmit={submit}>
          <label className="field"><span>Email</span><input name="email" type="email" required /></label>
          <label className="field"><span>Password</span><input name="password" type="password" required /></label>
          {error && <p className="error">{error}</p>}
          <button className="btn">Login</button>
        </form>
      </main>
    </div>
  );
}
