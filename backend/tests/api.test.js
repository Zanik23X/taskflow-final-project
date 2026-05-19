import request from "supertest";
import app from "../src/app.js";

async function register(overrides = {}) {
  const payload = {
    name: "Maya Chen",
    email: "maya@test.com",
    password: "secret123",
    ...overrides
  };
  const response = await request(app).post("/api/auth/register").send(payload);
  return { response, token: response.body.token, user: response.body.user };
}

describe("API routes", () => {
  test("register creates a user and returns a token", async () => {
    const { response } = await register();
    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe("maya@test.com");
    expect(response.body.token).toBeTruthy();
  });

  test("login rejects invalid credentials", async () => {
    await register();
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: "maya@test.com", password: "wrong-pass" });

    expect(response.status).toBe(401);
  });

  test("protected route rejects anonymous requests", async () => {
    const response = await request(app).get("/api/projects");
    expect(response.status).toBe(401);
  });

  test("project endpoint creates and searches projects with tags", async () => {
    const { token } = await register();
    await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Mobile App",
        description: "Build onboarding screens",
        status: "active",
        dueDate: "2026-06-15",
        tagNames: ["Design", "React"]
      })
      .expect(201);

    const response = await request(app)
      .get("/api/projects?q=onboarding&status=active")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.projects).toHaveLength(1);
    expect(response.body.projects[0].tags.map((tag) => tag.name)).toContain("design");
  });

  test("task CRUD is limited to authorized project members", async () => {
    const { token } = await register();
    const projectResponse = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Backend API",
        description: "Endpoints and tests",
        dueDate: "2026-07-10"
      });

    const taskResponse = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({
        project: projectResponse.body.project._id,
        title: "Write routes",
        details: "Projects and tasks",
        dueDate: "2026-06-01"
      });

    expect(taskResponse.status).toBe(201);

    const updateResponse = await request(app)
      .patch(`/api/tasks/${taskResponse.body.task._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "done" });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.task.status).toBe("done");
  });

  test("upload endpoint links avatar uploads to the current user", async () => {
    const { token } = await register();
    const response = await request(app)
      .post("/api/uploads")
      .set("Authorization", `Bearer ${token}`)
      .send({
        url: "https://utfs.io/f/avatar.png",
        key: "avatar.png",
        type: "avatar",
        mimeType: "image/png",
        size: 1200
      });

    expect(response.status).toBe(201);
    expect(response.body.upload.type).toBe("avatar");
  });
});
