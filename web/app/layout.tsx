import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeSync } from "@/components/theme";
import { THEME_SCRIPT } from "@/lib/theme";

export const metadata: Metadata = {
  title: { default: "Nigerian Smart Meal Planner", template: "%s · Smart Meal Planner" },
  description: "Weekly Nigerian meal timetables, kitchen inventory and shopping lists for your household.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Meal Planner", statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#1f4a33", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The class and colour-scheme on <html> are set by THEME_SCRIPT before the first paint, so React must not fight them.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        {children}
        <ThemeSync />
      </body>
    </html>
  );
}
