import Project from "../src/models/Project.js";
import User from "../src/models/User.js";
import { isProjectMember, normalizeTagName } from "../src/utils/validators.js";

describe("models and utilities", () => {
  test("User requires a valid password length", async () => {
    const user = new User({ name: "Ana", email: "ana@test.com", password: "123" });
    await expect(user.validate()).rejects.toThrow(/shorter than the minimum/);
  });

  test("User hashes passwords before saving", async () => {
    const user = await User.create({ name: "Ana", email: "ana@test.com", password: "secret123" });
    expect(user.password).not.toBe("secret123");
    await expect(user.comparePassword("secret123")).resolves.toBe(true);
  });

  test("normalizeTagName trims, lowercases, and collapses whitespace", () => {
    expect(normalizeTagName("  Frontend   Polish ")).toBe("frontend polish");
  });

  test("isProjectMember recognizes owners and members", async () => {
    const owner = await User.create({ name: "Owner", email: "owner@test.com", password: "secret123" });
    const member = await User.create({ name: "Member", email: "member@test.com", password: "secret123" });
    const project = new Project({
      title: "Launch Plan",
      description: "Coordinate work",
      dueDate: new Date(),
      owner: owner._id,
      members: [member._id]
    });

    expect(isProjectMember(project, owner._id)).toBe(true);
    expect(isProjectMember(project, member._id)).toBe(true);
  });

  test("isProjectMember supports populated owner and member refs", async () => {
    const owner = await User.create({ name: "Owner", email: "owner@test.com", password: "secret123" });
    const member = await User.create({ name: "Member", email: "member@test.com", password: "secret123" });
    const project = {
      owner,
      members: [member]
    };

    expect(isProjectMember(project, owner._id)).toBe(true);
    expect(isProjectMember(project, member._id)).toBe(true);
  });
});
