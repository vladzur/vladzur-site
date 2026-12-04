# Vladzur Site

[![Build and Deploy](https://github.com/vladzur/vladzur-site/actions/workflows/automation.yml/badge.svg)](https://github.com/vladzur/vladzur-site/actions/workflows/automation.yml)

Sitio oficial de Vladzur: drone, dark ambient y música electrónica experimental.
La aplicación está construida con Vue 3, Vite, TypeScript y generación estática por ruta.
Las imágenes se sirven en AVIF, WebP y JPEG con variantes responsivas.

## Requisitos

- Node.js `>= 24.15.0`
- npm (el proyecto usa `package-lock.json`)

## Instalación

```bash
npm ci
```

## Desarrollo

```bash
npm run dev
```

El servidor de desarrollo de Vite queda disponible en la URL que muestra la consola.

## Build y previsualización

```bash
npm run build
npm run preview
```

`npm run build` genera:

- `dist/index.html` para `/`
- `dist/music.html` para `/music`
- assets con hash en `dist/assets/`
- imágenes optimizadas en `dist/img/`

La hidratación ocurre después del HTML prerenderizado, por lo que el contenido es visible incluso si JavaScript tarda en cargar.

## Calidad

```bash
npm run lint
npm run typecheck
npm test
npm run check:dist
```

`npm run check` ejecuta lint, typecheck y tests en secuencia.
`npm run check:dist` requiere un build previo y valida los presupuestos de peso y el HTML generado.

## Imágenes

Los archivos originales se guardan en `media/masters/` y no se despliegan.
Los recursos que no se usan se conservan en `media/archive/`.

Las variantes optimizadas se generan en `public/img/` con:

```bash
npm run images:optimize
```

El script usa `sharp` y genera AVIF, WebP y JPEG para cada ancho definido.
Las portadas usan 400 y 800 px; el hero usa 640, 1280 y 1920 px.
También genera `public/img/og-cover.jpg` para redes sociales.

### Convención de nombres

- Hero: `public/img/hero/vladzur-hero-{ancho}.{formato}`
- Portadas: `public/img/covers/{slug}-{ancho}.{formato}`
- Playlists: `public/img/playlists/{slug}-{ancho}.{formato}`

Cuando cambie un arte, se generan archivos con un nombre nuevo (por ejemplo `primitivos-v2-800.avif`) y se actualiza la ruta base en `src/data/`.
Así la caché inmutable de un año nunca sirve una imagen vieja.

## Datos

Los discos y las playlists viven en:

- `src/data/releases.ts`
- `src/data/playlists.ts`

Ambos módulos están tipados con las interfaces de `src/types/content.ts`.
No hay estado global: las vistas importan los datos directamente.

## Analítica

GA4 y Hotjar se cargan después de `load` y de un periodo de inactividad, o ante la primera interacción.
El cargador está en `src/lib/analytics.ts`.
En desarrollo la analítica está desactivada por defecto.

## Despliegue

Cada push a `master` ejecuta lint, typecheck, tests, build y `check:dist`.
Si todo pasa, el workflow despliega a Firebase Hosting con el secreto `FIREBASE_TOKEN`.

Para desplegar manualmente:

```bash
npm run build
npx --yes firebase-tools@15.26.0 deploy --only hosting
```

`firebase.json` usa `cleanUrls` para servir `/music` desde `music.html` y aplica estas cabeceras. Al no existir un rewrite catch-all, las rutas desconocidas y los assets inexistentes devuelven 404:

- HTML: `Cache-Control: no-cache`
- `/assets/**` y `/img/**`: `public, max-age=31536000, immutable`

Después de un despliegue conviene verificar las cabeceras:

```bash
curl -I https://vladzur.com/
curl -I https://vladzur.com/music
curl -I https://vladzur.com/assets/<archivo>.js
curl -I https://vladzur.com/img/hero/vladzur-hero-1280.avif
```

## Presupuestos de rendimiento

| Métrica | Límite |
|---|---|
| `dist/` total | 6 MB |
| Archivo individual | 400 KB |
| Imagen individual | 300 KB |
| CSS comprimido | 50 KB |
| JavaScript comprimido | 100 KB |

Estos límites se comprueban en `scripts/check-dist.mjs` y en el CI.

## Estructura

```text
src/
  components/       Componentes de interfaz
  data/             Discos y playlists
  lib/              Analítica y utilidades
  router/           Rutas de Vue Router
  types/            Interfaces compartidas
  views/            Páginas Home y Music
  assets/scss/      Bulma con importaciones selectivas
media/
  masters/          Originales de las imágenes
  archive/          Recursos que no se usan
scripts/
  optimize-images.mjs
  check-dist.mjs
```
