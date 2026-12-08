// Serves the site from dist/ and rebuilds it when the source changes.
//
//   bun run dev            http://localhost:3000
//   PORT=8080 bun run dev
import { watch } from "node:fs";
import { join, normalize, sep } from "node:path";
import { buildSite, ROOT } from "./build.ts";

const dist = join(ROOT, "dist");

let building: Promise<void> | null = null;
let stale = false;
async function rebuild(): Promise<void> {
  if (building) {
    stale = true;
    return building;
  }
  const started = performance.now();
  building = buildSite(dist, false)
    .then(() => console.log(`built in ${(performance.now() - started).toFixed(0)} ms`))
    .catch((error) => console.error(error))
    .finally(() => {
      building = null;
      if (stale) {
        stale = false;
        void rebuild();
      }
    });
  return building;
}

await rebuild();
let timer: Timer | undefined;
for (const dir of ["packages", "apps", "site"]) {
  watch(join(ROOT, dir), { recursive: true }, (_event, file) => {
    if (!file || file.includes("node_modules")) return;
    clearTimeout(timer);
    timer = setTimeout(() => void rebuild(), 50);
  });
}

const server = Bun.serve({
  hostname: "localhost",
  port: Number(process.env.PORT ?? 3000),
  async fetch(request) {
    await building;
    const path = normalize(join(dist, decodeURIComponent(new URL(request.url).pathname)));
    if (path !== dist && !path.startsWith(dist + sep)) return new Response("Not found", { status: 404 });
    // Like GitHub Pages, send a folder's address without its trailing slash to the one with it.
    const url = new URL(request.url);
    if (!url.pathname.endsWith("/") && (await Bun.file(join(path, "index.html")).exists())) {
      return Response.redirect(`${url.pathname}/${url.search}`, 301);
    }
    for (const candidate of [path, join(path, "index.html")]) {
      const file = Bun.file(candidate);
      if ((await file.exists()) && (await file.stat()).isFile()) {
        return new Response(file, { headers: { "Cache-Control": "no-store" } });
      }
    }
    return new Response("Not found", { status: 404 });
  },
});
console.log(`http://localhost:${server.port}`);
