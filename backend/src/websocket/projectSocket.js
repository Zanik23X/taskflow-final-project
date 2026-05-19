import { WebSocketServer } from "ws";
import Message from "../models/Message.js";
import Project from "../models/Project.js";
import { verifyToken } from "../utils/jwt.js";
import { isProjectMember } from "../utils/validators.js";

const clients = new Map();

function send(ws, payload) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcast(projectId, payload) {
  for (const [client, meta] of clients.entries()) {
    if (meta.projectId === projectId) send(client, payload);
  }
}

function onlineUsers(projectId) {
  const users = new Map();
  for (const meta of clients.values()) {
    if (meta.projectId === projectId) {
      users.set(meta.user.id, meta.user);
    }
  }
  return [...users.values()];
}

export function attachProjectSocket(server) {
  const wss = new WebSocketServer({ server, path: "/ws/projects" });

  wss.on("connection", async (ws, request) => {
    try {
      const url = new URL(request.url, `http://${request.headers.host}`);
      const token = url.searchParams.get("token");
      const projectId = url.searchParams.get("projectId");
      const user = verifyToken(token);
      const project = await Project.findById(projectId);

      if (!project || !isProjectMember(project, user.id)) {
        ws.close(1008, "Project access denied");
        return;
      }

      clients.set(ws, { user, projectId });
      broadcast(projectId, { type: "online", users: onlineUsers(projectId) });

      ws.on("message", async (raw) => {
        const data = JSON.parse(raw.toString());
        if (data.type !== "message" || !data.body?.trim()) return;

        const message = await Message.create({
          body: data.body,
          project: projectId,
          sender: user.id,
          readBy: [user.id]
        });

        broadcast(projectId, {
          type: "message",
          message: {
            id: message._id,
            body: message.body,
            createdAt: message.createdAt,
            sender: user
          }
        });
      });

      ws.on("close", () => {
        clients.delete(ws);
        broadcast(projectId, { type: "online", users: onlineUsers(projectId) });
      });
    } catch {
      ws.close(1008, "Invalid socket request");
    }
  });

  return wss;
}
