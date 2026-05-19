import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ProjectForm from "../components/ProjectForm";

test("ProjectForm submits normalized project fields", async () => {
  const onCreate = jest.fn().mockResolvedValue(undefined);
  render(<ProjectForm onCreate={onCreate} />);

  fireEvent.change(screen.getByLabelText(/title/i), { target: { value: "Demo Project" } });
  fireEvent.change(screen.getByLabelText(/description/i), { target: { value: "Build the demo" } });
  fireEvent.change(screen.getByLabelText(/due date/i), { target: { value: "2026-06-01" } });
  fireEvent.change(screen.getByLabelText(/tags/i), { target: { value: "api, design" } });
  fireEvent.click(screen.getByRole("button", { name: /create project/i }));

  await waitFor(() => expect(onCreate).toHaveBeenCalledWith(
    expect.objectContaining({
      title: "Demo Project",
      description: "Build the demo",
      tagNames: ["api", "design"]
    })
  ));
});
