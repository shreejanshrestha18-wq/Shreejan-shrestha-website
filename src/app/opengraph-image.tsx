import { ImageResponse } from "next/og";
export const alt = "Shreejan Shrestha — Build your body. Transform your life.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OG() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        height: "100%",
        width: "100%",
        background: "#080808",
        color: "#fff",
        padding: 70,
        flexDirection: "column",
        justifyContent: "space-between",
        borderBottom: "14px solid #f5e600",
      }}
    >
      <div
        style={{
          display: "flex",
          color: "#f5e600",
          fontSize: 23,
          letterSpacing: 4,
        }}
      >
        SHREEJAN SHRESTHA / FITNESS COACH
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 83,
          fontWeight: 800,
          lineHeight: 1.05,
          flexDirection: "column",
        }}
      >
        <span>BUILD YOUR BODY.</span>
        <span style={{ color: "#f5e600" }}>TRANSFORM YOUR LIFE.</span>
      </div>
      <div style={{ display: "flex", fontSize: 23, color: "#a3a3a3" }}>
        Personalized coaching. Real accountability. Sustainable progress.
      </div>
    </div>,
    size,
  );
}
