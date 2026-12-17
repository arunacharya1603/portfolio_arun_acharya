const path = require("node:path");
const fs = require("node:fs/promises");
const esbuild = require("esbuild");
const sharp = require("sharp");

const root = path.join(__dirname, "..");
const out = path.join(root, "public", "world");
const data = path.join(root, "node_modules", ".cache", "world", "catalog.cjs");

async function build() {
  await esbuild.build({
    entryPoints: [path.join(__dirname, "catalog.ts")],
    bundle: true,
    platform: "node",
    outfile: data,
  });
  const { catalog, images } = require(data);
  await fs.mkdir(path.join(out, "projects"), { recursive: true });
  // Limit peak memory while decoding the full-size portfolio screenshots.
  for (const [i, project] of catalog.projects.entries()) {
    await sharp(path.join(root, "public", images[i]))
      .resize({ width: 1440, height: 930, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 89 })
      .toFile(path.join(root, "public", project.image));
  }
  await fs.writeFile(path.join(out, "content.json"), JSON.stringify(catalog));
  await esbuild.build({
    entryPoints: [path.join(__dirname, "main.js")],
    outfile: path.join(out, "passage.js"),
    target: "es2020",
    bundle: true,
    minify: true,
    legalComments: "inline",
  });
}

build().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
