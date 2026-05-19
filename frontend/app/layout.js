import { AuthProvider } from "../context/AuthContext";
import "./globals.css";

export const metadata = {
  title: "TaskFlow",
  description: "Collaborative MERN project workspace"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" translate="no" className="notranslate" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
