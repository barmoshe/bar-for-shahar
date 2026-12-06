import { ImageResponse } from "next/og";

// `force-static` is required for the GH_PAGES export build (ADR 0169).
export const dynamic = "force-static";

export const alt = "Bar Moshe, for Shahar Bar";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Satori renders Latin only, so the card stays English; the Hebrew title lives
// in the page metadata. Styled after the sbsgames.dev hero gradient.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #f4fafd, #dff0f8 50%, #cde8f4)",
          color: "#0d1f3c",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 26,
            fontWeight: 600,
            letterSpacing: 4,
            color: "#0a7f91",
          }}
        >
          BAR FOR SHAHAR
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 18,
            fontSize: 72,
            fontWeight: 800,
            lineHeight: 1.1,
            maxWidth: 950,
          }}
        >
          Bar Moshe builds games, tools and products with AI.
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 40,
            padding: "16px 32px",
            borderRadius: 16,
            background: "#22c55e",
            color: "#ffffff",
            fontSize: 28,
            fontWeight: 600,
            alignSelf: "flex-start",
          }}
        >
          Six live builds inside
        </div>
      </div>
    ),
    { ...size },
  );
}
