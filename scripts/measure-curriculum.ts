import dotenv from "dotenv";
dotenv.config();

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

interface MeasureResult {
  url: string;
  status: number;
  bytes: number;
  ms: number;
  moduleCount: number;
  lessonCount: number;
  serverTiming: string | null;
}

async function measureEndpoint(path: string): Promise<MeasureResult> {
  const url = `${BASE_URL}${path}`;
  const t0 = performance.now();
  const res = await fetch(url);
  const text = await res.text();
  const ms = Math.round((performance.now() - t0) * 100) / 100;
  const bytes = Buffer.byteLength(text, "utf8");
  let moduleCount = 0;
  let lessonCount = 0;
  try {
    const json = JSON.parse(text);
    moduleCount = Array.isArray(json.modules) ? json.modules.length : 0;
    lessonCount = Array.isArray(json.lessons) ? json.lessons.length : 0;
  } catch {
    // non-JSON response
  }
  return {
    url,
    status: res.status,
    bytes,
    ms,
    moduleCount,
    lessonCount,
    serverTiming: res.headers.get("server-timing"),
  };
}

async function main() {
  const paths = ["/api/database/curriculum"];
  if (process.argv.includes("--light")) {
    paths.push("/api/database/curriculum?light=1");
  }
  for (const p of paths) {
    try {
      const r = await measureEndpoint(p);
      console.log(
        `${r.url} -> status=${r.status} bytes=${r.bytes} (${(r.bytes / 1024).toFixed(1)} KB) ms=${r.ms} modules=${r.moduleCount} lessons=${r.lessonCount} server-timing=${r.serverTiming || "none"}`
      );
    } catch (err: any) {
      console.error(`Failed to measure ${p}:`, err?.message || err);
    }
  }
}

main();
