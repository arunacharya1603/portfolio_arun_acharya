// Run after npm run build. Verify the actual emitted documents and client chunks.
const assert = require("node:assert/strict");
const { readFileSync, existsSync } = require("node:fs");
const { join } = require("node:path");
const build = join(__dirname, "..", ".next");
const read = (file) => readFileSync(join(build, file), "utf8");
const home = read("server/app/index.html");
const world = read("server/app/world.body");

assert.match(home, /<a [^>]*href="\/world"[^>]*>[^]*?Portfolio in 3D/);
assert.match(world, /<a [^>]*href="\/"[^>]*>[^]*?Back to portfolio/);
assert.match(world, /src="\/world\/passage\.js"/);
assert.doesNotMatch(world, /\/_next\/static\/chunks/);
for (const [, asset] of world.matchAll(/(?:src=|href=|url\()["']?(\/world\/[\w.-]+)/g)) {
  assert.ok(existsSync(join(__dirname, "../public", asset)), `Missing ${asset}`);
}
const manifest = JSON.parse(read("app-build-manifest.json"));
const resources = new Set(Object.values(manifest.pages).flat());
for (const file of resources) {
  assert.doesNotMatch(read(file), /\/world\/(passage\.js|valley\.bin|take\.json|content\.json)|THREE\.WebGLRenderer/, file);
}
const routes = Object.keys(JSON.parse(read("prerender-manifest.json")).routes);
for (const route of routes) {
  const name = route === "/" ? "index" : route.slice(1);
  const file = `server/app/${name}.html`;
  if (existsSync(join(build, file))) {
    assert.doesNotMatch(read(file), /<(?:link|script|img|iframe) [^>]*(?:src|href)="\/world\b/, route);
  }
}
console.log(`3D entry, return link, resources and isolation passed across ${resources.size} client files.`);
