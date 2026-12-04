<template>
  <picture>
    <source
      :srcset="srcSet('avif')"
      :sizes="sizes"
      type="image/avif"
    >
    <source
      :srcset="srcSet('webp')"
      :sizes="sizes"
      type="image/webp"
    >
    <img
      :src="fallback"
      :srcset="srcSet('jpg')"
      :sizes="sizes"
      :width="width"
      :height="height"
      :alt="alt"
      :loading="loading"
      decoding="async"
      :fetchpriority="fetchpriority"
    >
  </picture>
</template>

<script setup lang="ts">
interface Props {
  /** Ruta base de las variantes, sin sufijo de ancho ni extensión. */
  base: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  widths?: number[];
  loading?: 'lazy' | 'eager';
  fetchpriority?: 'high' | 'low' | 'auto';
}

const props = withDefaults(defineProps<Props>(), {
  widths: () => [400, 800],
  loading: 'lazy',
  fetchpriority: 'auto',
});

/** Construye el atributo srcset para un formato concreto. */
function srcSet(format: 'avif' | 'webp' | 'jpg'): string {
  return props.widths
    .map((orderWidth) => `${props.base}-${orderWidth}.${format} ${orderWidth}w`)
    .join(', ');
}

const fallback = `${props.base}-${props.widths[props.widths.length - 1]}.jpg`;
</script>
