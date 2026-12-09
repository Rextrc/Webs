import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0a0a09" }}>
        <div style={{ width: 92, height: 92, borderRadius: 9999, border: "13px solid #edebe6", display: "flex" }} />
      </div>
    ),
    size,
  );
}
