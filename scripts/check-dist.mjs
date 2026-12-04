import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const root = process.cwd();
const distDir = path.join(root, 'dist');

const budgets = {
  totalBytes: 6 * 1024 * 1024,
  fileBytes: 400 * 1024,
  imageBytes: 300 * 1024,
  cssGzipBytes: 50 * 1024,
  jsGzipBytes: 100 * 1024,
};

const failures = [];

/** Registra un fallo sin detener el resto de comprobaciones. */
function check(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

/** Recorre un directorio y devuelve todos los archivos. */
async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...await walk(entryPath));
    } else {
      files.push(entryPath);
    }
  }

  return files;
}

/** Comprime un archivo para medir el tamaño que recibe el navegador. */
function gzipSize(content) {
  return gzipSync(content).length;
}

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function main() {
  try {
    await stat(distDir);
  } catch {
    throw new Error('No existe dist/. Ejecuta primero "npm run build".');
  }

  const files = await walk(distDir);
  const relativeFiles = files.map((file) => path.relative(distDir, file));
  const sizes = new Map();

  let totalBytes = 0;

  for (const file of files) {
    const info = await stat(file);
    sizes.set(file, info.size);
    totalBytes += info.size;
  }

  const indexHtmlPath = path.join(distDir, 'index.html');
  const musicHtmlPath = path.join(distDir, 'music.html');

  check(relativeFiles.includes('index.html'), 'Falta dist/index.html.');
  check(relativeFiles.includes('music.html'), 'Falta dist/music.html.');

  const indexHtml = await readFile(indexHtmlPath, 'utf8').catch(() => '');
  const musicHtml = await readFile(musicHtmlPath, 'utf8').catch(() => '');

  check(indexHtml.includes('<picture'), 'La portada no contiene <picture>.');
  check(
    indexHtml.includes('fetchpriority="high"'),
    'El hero no tiene fetchpriority="high".',
  );
  check(indexHtml.includes('Anomalies'), 'La portada no contiene "Anomalies".');
  check(indexHtml.includes('Primitivos'), 'La portada no contiene "Primitivos".');
  check(indexHtml.includes('Universum'), 'La portada no contiene "Universum".');
  check(
    musicHtml.includes('Dark Ambient Collection'),
    'La página de música no contiene las playlists.',
  );
  check(
    musicHtml.includes('Anomalies'),
    'La página de música no contiene los discos.',
  );

  for (const [name, html] of [['index.html', indexHtml], ['music.html', musicHtml]]) {
    for (const forbidden of ['cdn.jsdelivr.net', 'static.hotjar.com', 'Primitivos.png', 'VladzurHeader.png']) {
      check(!html.includes(forbidden), `${name} todavía referencia "${forbidden}".`);
    }
  }

  const cssFiles = files.filter((file) => file.endsWith('.css'));
  const jsFiles = files.filter((file) => file.endsWith('.js'));
  const imageFiles = files.filter((file) => (
    file.startsWith(path.join(distDir, 'img')) && /\.(avif|webp|jpe?g|png)$/i.test(file)
  ));

  let cssGzipBytes = 0;
  for (const file of cssFiles) {
    cssGzipBytes += gzipSize(await readFile(file));
  }

  let jsGzipBytes = 0;
  for (const file of jsFiles) {
    jsGzipBytes += gzipSize(await readFile(file));
  }

  check(cssFiles.length > 0, 'No se generó CSS.');
  check(jsFiles.length > 0, 'No se generó JavaScript.');
  check(imageFiles.length > 0, 'No se generaron imágenes optimizadas.');
  check(
    imageFiles.some((file) => file.endsWith('.avif')),
    'No hay variantes AVIF.',
  );
  check(
    imageFiles.some((file) => file.endsWith('.webp')),
    'No hay variantes WebP.',
  );
  check(
    relativeFiles.includes(path.join('img', 'og-cover.jpg')),
    'Falta la imagen Open Graph.',
  );

  for (const file of imageFiles) {
    const size = sizes.get(file) ?? 0;
    check(
      size <= budgets.imageBytes,
      `${path.relative(distDir, file)} supera 300 KB (${formatKb(size)}).`,
    );
  }

  for (const file of files) {
    const size = sizes.get(file) ?? 0;
    check(
      size <= budgets.fileBytes,
      `${path.relative(distDir, file)} supera 400 KB (${formatKb(size)}).`,
    );
  }

  check(
    totalBytes <= budgets.totalBytes,
    `dist/ supera 6 MB (${formatKb(totalBytes)}).`,
  );
  check(
    cssGzipBytes <= budgets.cssGzipBytes,
    `El CSS comprimido supera 50 KB (${formatKb(cssGzipBytes)}).`,
  );
  check(
    jsGzipBytes <= budgets.jsGzipBytes,
    `El JavaScript comprimido supera 100 KB (${formatKb(jsGzipBytes)}).`,
  );

  console.log(`Archivos en dist: ${files.length}`);
  console.log(`Peso total: ${formatKb(totalBytes)}`);
  console.log(`CSS gzip: ${formatKb(cssGzipBytes)}`);
  console.log(`JS gzip: ${formatKb(jsGzipBytes)}`);
  console.log(`Imágenes: ${imageFiles.length}`);

  const largestImage = imageFiles.reduce((largest, file) => {
    const size = sizes.get(file) ?? 0;
    return size > (sizes.get(largest) ?? 0) ? file : largest;
  }, imageFiles[0]);

  if (largestImage) {
    console.log(
      `Imagen más pesada: ${path.relative(distDir, largestImage)} (${formatKb(sizes.get(largestImage) ?? 0)})`,
    );
  }

  if (failures.length > 0) {
    console.error('\nFallaron los presupuestos de build:');
    failures.forEach((failure) => console.error(`- ${failure}`));
    process.exitCode = 1;
  } else {
    console.log('\nTodos los presupuestos de build se cumplen.');
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
