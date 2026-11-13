import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Nigerian Smart Meal Planner", template: "%s · Smart Meal Planner" },
  description: "Weekly Nigerian meal timetables, kitchen inventory, shopping lists and a foodstuff vendor marketplace for your household.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Meal Planner", statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#1e6f42", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
