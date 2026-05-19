import Link from "next/link";
import Nav from "../components/Nav";

export default function HomePage() {
  return (
    <div className="shell">
      <Nav />
      <main className="main hero">
        <section>
          <h1>TaskFlow</h1>
          <p>
            A full-stack project workspace for teams to plan projects, manage tasks, upload
            assets, and collaborate in real time.
          </p>
          <div className="nav">
            <Link href="/register">Start workspace</Link>
            <Link className="secondary" href="/login">Sign in</Link>
          </div>
        </section>
        <div className="hero-visual" aria-label="Team workspace" />
      </main>
    </div>
  );
}
