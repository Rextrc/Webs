import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", background: "#0a0a0a" }}>
        <div style={{ width: 92, height: 92, borderRadius: 9999, border: "14px solid #ffffff", display: "flex" }} />
        <div style={{ position: "absolute", right: 38, bottom: 42, width: 20, height: 20, borderRadius: 9999, background: "#ff3333", display: "flex" }} />
      </div>
    ),
    size,
  );
}
