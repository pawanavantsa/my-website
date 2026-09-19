import { ImageResponse } from "next/og";

export const alt = "Xeroura Technologies — AI products and software worldwide";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0a0a",
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 22,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.38)",
          }}
        >
          Xeroura Technologies
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              display: "flex",
              fontSize: 72,
              fontWeight: 300,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#ffffff",
            }}
          >
            AI products and software
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 48,
              fontWeight: 300,
              letterSpacing: "-0.03em",
              color: "#7ec8ff",
            }}
          >
            for teams worldwide
          </div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 24,
            color: "rgba(255,255,255,0.4)",
          }}
        >
          Hyderabad studio · xeroura.com
        </div>
      </div>
    ),
    { ...size },
  );
}
