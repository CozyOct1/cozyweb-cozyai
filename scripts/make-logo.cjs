const sharp = require("sharp");
const path = require("path");

const SRC =
  "C:/Users/cozy/AppData/Local/Temp/claude/3c11d4a79b91537c/4d25e0b9-c7a9-42a8-9349-fb8a9655082f/images/1.webp";
const OUT = path.join(__dirname, "..", "public");

(async () => {
  const {data, info} = await sharp(SRC)
    .flatten({background: "#ffffff"})
    .ensureAlpha()
    .raw()
    .toBuffer({resolveWithObject: true});

  const {width, height} = info;
  const out = Buffer.alloc(width * height * 4);

  for (let i = 0; i < width * height; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    let alpha = Math.max(0, Math.min(255, Math.round(255 - lum)));
    if (alpha < 12) alpha = 0;
    out[i * 4] = 0;
    out[i * 4 + 1] = 0;
    out[i * 4 + 2] = 0;
    out[i * 4 + 3] = alpha;
  }

  const glyph = sharp(out, {raw: {width, height, channels: 4}})
    .trim({threshold: 8})
    .png()
    .toBuffer();

  const trimmed = await glyph;
  const meta = await sharp(trimmed).metadata();
  const side = Math.max(meta.width, meta.height);
  const pad = Math.round(side * 0.06);

  const square = await sharp(trimmed)
    .extend({
      top: pad,
      bottom: pad,
      left: pad,
      right: pad,
      background: {r: 0, g: 0, b: 0, alpha: 0},
    })
    .resize(512, 512, {fit: "contain", background: {r: 0, g: 0, b: 0, alpha: 0}})
    .png()
    .toBuffer();

  await sharp(square).resize(256, 256).png({compressionLevel: 9}).toFile(path.join(OUT, "logo.png"));
  await sharp(square).resize(64, 64).png().toFile(path.join(OUT, "favicon.png"));
  await sharp(square)
    .resize(360, 360, {fit: "contain", background: {r: 0, g: 0, b: 0, alpha: 0}})
    .extend({
      top: 60,
      bottom: 60,
      left: 60,
      right: 60,
      background: {r: 246, g: 241, b: 232, alpha: 1},
    })
    .resize(180, 180)
    .png()
    .toFile(path.join(OUT, "apple-touch-icon.png"));

  console.log("glyph", meta.width, meta.height, "-> logo.png 256, favicon.png 64, apple-touch-icon.png 180");
})();
