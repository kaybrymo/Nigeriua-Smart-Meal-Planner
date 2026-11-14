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
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
