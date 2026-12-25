import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nigerian Smart Meal Planner",
    short_name: "Meal Planner",
    description: "Weekly Nigerian meal timetables, kitchen inventory and shopping lists.",
    start_url: "/home",
    display: "standalone",
    background_color: "#f3f1e8",
    theme_color: "#1f4a33",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      // Android cuts this one to its own shape, so it is a full square. The bowl sits inside the part it never cuts.
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
