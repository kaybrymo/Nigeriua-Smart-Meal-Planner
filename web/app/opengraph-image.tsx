import { ImageResponse } from "next/og";
import { LOGO } from "@/lib/logo";

// The card X, WhatsApp and others show when someone shares a link to the site.
export const alt = "Smart Meal Planner: Nigerian meals, planned for the week";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const DISHES = ["Jollof", "Egusi", "Amala", "Banga", "Akara", "Tuwo", "Moi moi", "Afang"];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, color: "white",
        background: "radial-gradient(circle at 10% 0%, rgba(200,238,85,0.32), transparent 45%), radial-gradient(circle at 100% 100%, rgba(200,238,85,0.18), transparent 50%)", backgroundColor: "#1a3d2a" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="76" height="76" viewBox="0 0 64 64">
            <rect width="64" height="64" rx="20" fill={LOGO.greenOnDark} />
            <path fill={LOGO.cream} d={LOGO.food} />
            <path fill={LOGO.lime} fillRule="evenodd" d={LOGO.bowl} />
            <path fill={LOGO.lime} d={LOGO.foot} />
          </svg>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 34, fontWeight: 700 }}>Smart Meal Planner</span>
            <span style={{ fontSize: 18, letterSpacing: 4, color: "rgba(255,255,255,0.7)" }}>NIGERIAN KITCHEN</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>&ldquo;What are we eating today?&rdquo;</span>
          <span style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.1, color: "#c8ee55" }}>Sorted.</span>
          <span style={{ marginTop: 22, fontSize: 30, color: "rgba(255,255,255,0.8)" }}>Weekly meal plans, shopping list and kitchen, free and open source.</span>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {DISHES.map((d) => (
            <span key={d} style={{ fontSize: 22, padding: "8px 18px", borderRadius: 999, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)" }}>{d}</span>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
