"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:4000/ws/projects";

export default function LiveProjectRoom({ projectId }) {
  const { token } = useAuth();
  const socketRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [online, setOnline] = useState([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!token || !projectId) return;

    api(`/api/messages/projects/${projectId}`)
      .then((data) => setMessages(data.messages))
      .catch(() => setMessages([]));

    const socket = new WebSocket(`${WS_URL}?token=${token}&projectId=${projectId}`);
    socketRef.current = socket;

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "online") setOnline(data.users);
      if (data.type === "message") setMessages((items) => [...items, data.message]);
    };

    return () => socket.close();
  }, [token, projectId]);

  async function submit(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const body = form.get("message");
    setSending(true);
    socketRef.current?.send(JSON.stringify({ type: "message", body }));
    formElement.reset();
    setTimeout(() => setSending(false), 250);
  }

  return (
    <section className="chat">
      <div>
        <div className="section-heading">
          <h2>Live room</h2>
          <p className="muted">Messages are saved and shown when you reopen the project.</p>
        </div>
        <div className="messages card" aria-label="Live messages">
          {messages.length === 0 && <p className="muted">No messages yet.</p>}
          {messages.map((message) => (
            <div className="message" key={message.id || message._id}>
              <strong>{message.sender.name}</strong>
              <p>{message.body}</p>
            </div>
          ))}
        </div>
        <form className="search" onSubmit={submit}>
          <input name="message" placeholder="Write a message" required />
          <button className="btn" disabled={sending}>{sending ? "Sending..." : "Send"}</button>
        </form>
      </div>
      <aside className="card">
        <h3>Online</h3>
        {online.map((user) => <p key={user.id}>{user.name}</p>)}
      </aside>
    </section>
  );
}
