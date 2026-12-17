// Run with node scripts/generate-brand-icons.cjs after changing the Join artwork.
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const dir = path.join(__dirname, "../public");
const logo = fs.readFileSync(path.join(dir, "brand/join.svg"), "utf8").replaceAll("\r\n", "\n");
const save = (file, data) => fs.writeFileSync(path.join(dir, file), data);

// Give small tabs a little more ink. Use the white mark on dark browser chrome.
const tab = logo.replace('viewBox="0 0 1280 1280"', 'viewBox="40 40 1200 1200"');
const png = (svg, size) => sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();

// ICO stores a six-byte header, one 16-byte entry per size and the PNG payloads.
function ico(frames) {
  const header = Buffer.alloc(6 + 16 * frames.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);
  let offset = header.length;
  for (const [index, { size, data }] of frames.entries()) {
    const entry = 6 + 16 * index;
    header[entry] = header[entry + 1] = size === 256 ? 0 : size;
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  }
  return Buffer.concat([header, ...frames.map(frame => frame.data)]);
}

async function main() {
  save("favicon.svg", tab.replace("</title>", `</title>
<style>@media (prefers-color-scheme: dark) { path { fill: white; } }</style>`));
  const frames = [];
  for (const size of [16, 32, 48, 64, 256]) {
    const data = await png(tab, size);
    frames.push({ size, data });
    if (size === 16 || size === 32) save(`favicon-${size}x${size}.png`, data);
    if (size === 256) save("favicon.png", data);
  }
  save("favicon.ico", ico(frames));
  for (const size of [192, 512]) save(`icon-${size}x${size}.png`, await png(logo, size));

  // Keep all corners inside the maskable icon's central 80% safe circle.
  const padded = logo.replace('viewBox="0 0 1280 1280"', 'viewBox="-128 -128 1536 1536"');
  for (const [file, size] of [["apple-touch-icon.png", 180], ["icon-maskable-512x512.png", 512]]) {
    save(file, await sharp(Buffer.from(padded)).resize(size).flatten({ background: "#ffffff" }).png().toBuffer());
  }
  // Previously published links to the raster logo should also show Join.
  save("brand/arun-graphic-logo-v2-transparent.png", await png(logo, 1280));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
