import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const mastersDir = path.join(root, 'media/masters');
const outputDir = path.join(root, 'public/img');

const FORMAT_EXTENSIONS = {
  avif: 'avif',
  webp: 'webp',
  jpg: 'jpg',
  png: 'png',
};

/**
 * Plan de generación.
 * `square` recorta a un cuadrado; `width` conserva la proporción original.
 */
const plans = [
  {
    source: 'VladzurHeader.png',
    base: 'hero/vladzur-hero',
    widths: [640, 1280, 1920],
    resize: 'width',
    formats: ['avif', 'webp', 'jpg'],
    quality: { avif: 50, webp: 78, jpg: 82 },
  },
  {
    source: 'anomalies.jpg',
    base: 'covers/anomalies',
    widths: [400, 800],
    resize: 'square',
    formats: ['avif', 'webp', 'jpg'],
    quality: { avif: 50, webp: 78, jpg: 82 },
  },
  {
    source: 'Primitivos.png',
    base: 'covers/primitivos',
    widths: [400, 800],
    resize: 'square',
    formats: ['avif', 'webp', 'jpg'],
    quality: { avif: 50, webp: 78, jpg: 82 },
  },
  {
    source: 'DomeritaTorilaca.jpg',
    base: 'covers/domerita-torilaca',
    widths: [400, 800],
    resize: 'square',
    formats: ['avif', 'webp', 'jpg'],
    quality: { avif: 50, webp: 78, jpg: 82 },
  },
  {
    source: 'Universum.jpg',
    base: 'covers/universum',
    widths: [400, 800],
    resize: 'square',
    formats: ['avif', 'webp', 'jpg'],
    quality: { avif: 50, webp: 78, jpg: 82 },
  },
  {
    source: 'DARK.jpg',
    base: 'playlists/dark',
    widths: [400, 800],
    resize: 'square',
    formats: ['avif', 'webp', 'jpg'],
    quality: { avif: 50, webp: 78, jpg: 82 },
  },
  {
    source: 'halloween.jpg',
    base: 'playlists/halloween',
    widths: [400, 800],
    resize: 'square',
    formats: ['avif', 'webp', 'jpg'],
    quality: { avif: 50, webp: 78, jpg: 82 },
  },
  {
    source: 'sounds_of_mistery.jpg',
    base: 'playlists/sounds-of-mistery',
    widths: [400, 800],
    resize: 'square',
    formats: ['avif', 'webp', 'jpg'],
    quality: { avif: 50, webp: 78, jpg: 82 },
  },
  {
    source: 'Vladzur.png',
    base: 'vladzur-logo',
    widths: [344],
    resize: 'width',
    formats: ['webp', 'png'],
    quality: { webp: 85, png: 90 },
  },
];

/** Aplica la codificación correcta según el formato solicitado. */
function encode(image, format, quality) {
  switch (format) {
    case 'avif':
      return image.avif({ quality, effort: 4 });
    case 'webp':
      return image.webp({ quality, effort: 4 });
    case 'jpg':
      return image.jpeg({ quality, mozjpeg: true, progressive: true });
    case 'png':
      return image.png({ compressionLevel: 9, palette: true });
    default:
      throw new Error(`Formato no soportado: ${format}`);
  }
}

/** Genera una imagen de salida con el ancho y formato indicados. */
async function generate(plan, width, format) {
  const sourcePath = path.join(mastersDir, plan.source);
  const outputPath = path.join(
    outputDir,
    `${plan.base}-${width}.${FORMAT_EXTENSIONS[format]}`,
  );

  await mkdir(path.dirname(outputPath), { recursive: true });

  let image = sharp(sourcePath).rotate();

  if (plan.resize === 'square') {
    image = image.resize(width, width, { fit: 'cover', position: 'centre' });
  } else {
    image = image.resize({ width });
  }

  await encode(image, format, plan.quality[format]).toFile(outputPath);

  const { size } = await stat(outputPath);
  console.log(
    `${path.relative(root, outputPath).padEnd(48)} ${(size / 1024).toFixed(1).padStart(8)} KB`,
  );

  return { outputPath, size };
}

/** Genera la imagen para compartir en redes sociales. */
async function generateOpenGraph() {
  const sourcePath = path.join(mastersDir, 'VladzurHeader.png');
  const outputPath = path.join(outputDir, 'og-cover.jpg');
  await mkdir(path.dirname(outputPath), { recursive: true });

  await sharp(sourcePath)
    .rotate()
    .resize(1200, 630, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 82, mozjpeg: true, progressive: true })
    .toFile(outputPath);

  const { size } = await stat(outputPath);
  console.log(
    `${path.relative(root, outputPath).padEnd(48)} ${(size / 1024).toFixed(1).padStart(8)} KB`,
  );

  return { outputPath, size };
}

async function main() {
  const results = [];

  for (const plan of plans) {
    for (const width of plan.widths) {
      for (const format of plan.formats) {
        results.push(await generate(plan, width, format));
      }
    }
  }

  results.push(await generateOpenGraph());

  const largest = results.reduce((max, result) => (
    result.size > max.size ? result : max
  ), results[0]);

  console.log(
    `\nTotal generado: ${(results.reduce((sum, result) => sum + result.size, 0) / 1024 / 1024).toFixed(2)} MB`,
  );

  if (largest.size > 300 * 1024) {
    throw new Error(
      `La variante más pesada supera 300 KB: ${largest.outputPath} (${(largest.size / 1024).toFixed(1)} KB)`,
    );
  }
}

main().catch((error) => {
  console.error('No se pudieron generar las imágenes:', error);
  process.exitCode = 1;
});
