import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeSync } from "@/components/theme";
import { THEME_SCRIPT } from "@/lib/theme";
import { SITE_TAGLINE, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { default: "Nigerian Smart Meal Planner", template: "%s · Smart Meal Planner" },
  description: SITE_TAGLINE,
  metadataBase: new URL(SITE_URL),
  openGraph: { type: "website", siteName: "Smart Meal Planner", title: "Smart Meal Planner · Nigerian meals, planned for the week", description: SITE_TAGLINE, url: "/" },
  twitter: { card: "summary_large_image", title: "Smart Meal Planner · Nigerian meals, planned for the week", description: SITE_TAGLINE },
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
