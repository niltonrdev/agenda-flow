import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TAMANHO = 2732;
const FONT = "/usr/share/fonts/truetype/macos/Inter-SemiBold.ttf";

const EMBLEMA = `
  <path d="M56.5 15.5a48 48 0 1 1-25.6 83.3L14 104.5l5.2-17.3A48 48 0 0 1 56.5 15.5Z"
        stroke="#F4F7F4" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="36" y="38" width="48" height="45" rx="7.5" stroke="#F4F7F4" stroke-width="5.5" stroke-linejoin="round"/>
  <path d="M36.5 51.5h47" stroke="#F4F7F4" stroke-width="5" stroke-linecap="round"/>
  <path d="M49 31.5v11M71 31.5v11" stroke="#F4F7F4" stroke-width="5.5" stroke-linecap="round"/>
  <g fill="#F4F7F4">
    <rect x="42.5" y="57.5" width="6.5" height="6.5" rx="1.6"/>
    <rect x="53" y="57.5" width="6.5" height="6.5" rx="1.6"/>
    <rect x="42.5" y="69.5" width="6.5" height="6.5" rx="1.6"/>
    <rect x="53" y="69.5" width="6.5" height="6.5" rx="1.6"/>
    <rect x="63.5" y="69.5" width="6.5" height="6.5" rx="1.6"/>
  </g>
  <path d="M63 61.8l3.9 4 8-8.8" stroke="#5CC489" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
`;

function svgSplash(lado) {
  const cx = lado / 2;
  const emblema = Math.round(lado * 0.22);
  const emblemaY = Math.round(lado * 0.4);
  const textoY = emblemaY + emblema / 2 + Math.round(lado * 0.055);
  const fonte = Math.round(lado * 0.032);
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${lado}" height="${lado}" viewBox="0 0 ${lado} ${lado}">
  <defs>
    <linearGradient id="fundo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#142A20"/>
      <stop offset="48%" stop-color="#13261D"/>
      <stop offset="100%" stop-color="#0F2018"/>
    </linearGradient>
    <radialGradient id="brilho" cx="50%" cy="38%" r="42%">
      <stop offset="0%" stop-color="#5CC489" stop-opacity="0.07"/>
      <stop offset="100%" stop-color="#5CC489" stop-opacity="0"/>
    </radialGradient>
    <style>
      @font-face {
        font-family: "InterSplash";
        src: url("file://${FONT}");
        font-weight: 600;
      }
    </style>
  </defs>
  <rect width="${lado}" height="${lado}" fill="url(#fundo)"/>
  <rect width="${lado}" height="${lado}" fill="url(#brilho)"/>
  <g transform="translate(${cx - emblema / 2} ${emblemaY - emblema / 2}) scale(${emblema / 128})">
    ${EMBLEMA}
  </g>
  <text x="${cx}" y="${textoY}" text-anchor="middle" fill="#F4F7F4"
        font-family="InterSplash, Inter, -apple-system, sans-serif"
        font-size="${fonte}" font-weight="600" letter-spacing="-0.02em">Agenda Inteligente</text>
</svg>`);
}

async function pngDe(lado) {
  return sharp(svgSplash(lado))
    .resize(lado, lado, { fit: "fill" })
    .png()
    .toBuffer();
}

const destinos = [
  ["assets/splash.png", TAMANHO],
  ["assets/splash-dark.png", TAMANHO],
  [
    "ios/App/App/Assets.xcassets/Splash.imageset/Default@1x~universal~anyany.png",
    911,
  ],
  [
    "ios/App/App/Assets.xcassets/Splash.imageset/Default@1x~universal~anyany-dark.png",
    911,
  ],
  [
    "ios/App/App/Assets.xcassets/Splash.imageset/Default@2x~universal~anyany.png",
    1821,
  ],
  [
    "ios/App/App/Assets.xcassets/Splash.imageset/Default@2x~universal~anyany-dark.png",
    1821,
  ],
  [
    "ios/App/App/Assets.xcassets/Splash.imageset/Default@3x~universal~anyany.png",
    TAMANHO,
  ],
  [
    "ios/App/App/Assets.xcassets/Splash.imageset/Default@3x~universal~anyany-dark.png",
    TAMANHO,
  ],
];

const cache = new Map();
for (const [rel, lado] of destinos) {
  if (!cache.has(lado)) cache.set(lado, await pngDe(lado));
  const destino = path.join(raiz, rel);
  await mkdir(path.dirname(destino), { recursive: true });
  await writeFile(destino, cache.get(lado));
  console.log("escreveu", rel);
}
