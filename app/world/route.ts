import { readFile } from "node:fs/promises";
import { join } from "node:path";

// A complete document keeps the canvas, gestures and styles independent of
// the main layout and its smooth scrolling. No iframe or React client bundle.
export const dynamic = "force-static";

export async function GET() {
  const html = await readFile(join(process.cwd(), "world", "index.html"), "utf8");
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
