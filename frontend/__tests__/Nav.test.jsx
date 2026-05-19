import { render, screen } from "@testing-library/react";
import Nav from "../components/Nav";
import { AuthProvider } from "../context/AuthContext";

jest.mock("next/link", () => {
  return function Link({ href, children, ...props }) {
    return <a href={href} {...props}>{children}</a>;
  };
});

test("Nav renders guest authentication links", () => {
  render(
    <AuthProvider>
      <Nav />
    </AuthProvider>
  );

  expect(screen.getByRole("link", { name: /login/i })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /register/i })).toBeInTheDocument();
});
