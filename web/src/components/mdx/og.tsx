import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

let logoCache: string | null = null;

/**
 * The Mr Chikoo bear logo as a PNG data URL (next/og can't render WebP).
 * Read from public/ at build/render time so no network fetch is needed.
 */
export function chikooLogoDataUrl(): string {
  if (!logoCache) {
    const png = readFileSync(join(process.cwd(), "public/assets/chikoo-logo-256.png"));
    logoCache = `data:image/png;base64,${png.toString("base64")}`;
  }
  return logoCache;
}

/**
 * Branded 1200×630 share card: page title + "Mr Chikoo" on a blue gradient.
 * Uses the built-in font only (no remote font fetches at build time).
 */
export function renderOgImage({ title, eyebrow }: { title: string; eyebrow: string }) {
  const fontSize = title.length > 70 ? 54 : title.length > 45 ? 64 : 76;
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
          background: "linear-gradient(135deg, #1D4ED8 0%, #2563EB 45%, #1E3A8A 100%)",
          color: "white",
        }}
      >
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: "uppercase",
            background: "rgba(255,255,255,0.16)",
            borderRadius: 999,
            padding: "10px 26px",
          }}
        >
          {eyebrow}
        </div>
        <div style={{ display: "flex", fontSize, fontWeight: 800, lineHeight: 1.1, maxWidth: 1040 }}>{title}</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 40, fontWeight: 800 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={chikooLogoDataUrl()}
              width={64}
              height={64}
              alt=""
              style={{ borderRadius: 18, border: "3px solid white", marginRight: 18 }}
            />
            Mr Chikoo
          </div>
          <div style={{ display: "flex", fontSize: 28, opacity: 0.85 }}>mrchikoo.com</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
