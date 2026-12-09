import { ImageResponse } from "next/og";

// Root OG / share card for mrchikoo.com (1200×630). Child routes inherit it
// unless they ship their own opengraph-image (blog / compare / glossary do).
// Uses only next/og's bundled font and no remote assets, so it renders offline.

export const alt = "Mr Chikoo — Learn AI with games, free AI test, ₹9 certificate";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * The bundled font is latin-only and has no "₹" glyph (a missing glyph would make
 * next/og fetch a font from Google at build time), so the rupee sign is drawn as SVG.
 * Paths from Lucide "indian-rupee" (ISC licence).
 */
function Rupee({ size: s }: { size: number }) {
  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#FDE68A"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 3h12" />
      <path d="M6 8h12" />
      <path d="m6 13 8.5 8" />
      <path d="M6 13h3" />
      <path d="M9 13c6.667 0 6.667-10 0-10" />
    </svg>
  );
}

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background:
            "linear-gradient(135deg, #1A3673 0%, #1D4ED8 55%, #3B82F6 100%)",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 72,
              height: 72,
              borderRadius: 20,
              background: "#9FE1FF",
              color: "#1A3673",
              fontSize: 44,
              fontWeight: 700,
              marginRight: 20,
            }}
          >
            C
          </div>
          <div style={{ fontSize: 36, color: "#BFDBFE" }}>mrchikoo.com</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 120,
              fontWeight: 700,
              letterSpacing: -3,
              lineHeight: 1,
            }}
          >
            Mr Chikoo
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginTop: 32,
              fontSize: 44,
              color: "#E0F2FE",
            }}
          >
            <span>Learn AI with games · Free AI test ·&nbsp;</span>
            <Rupee size={40} />
            <span style={{ color: "#FDE68A" }}>9 certificate</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 28,
            color: "#BFDBFE",
          }}
        >
          For students in India · Web app + Android
        </div>
      </div>
    ),
    { ...size },
  );
}
