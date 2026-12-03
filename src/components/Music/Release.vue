<template>
  <div class="card">
    <div class="card-image">
      <figure
        class="image is-square is-clickable"
        @click="handleClick"
      >
        <responsive-picture
          :base="release.image"
          :alt="`Portada de ${release.title}`"
          :width="800"
          :height="800"
          sizes="(max-width: 768px) 92vw, (max-width: 1024px) 45vw, 300px"
        />
      </figure>
    </div>
    <div class="card-content">
      <div class="media">
        <div class="media-content">
          <p class="title is-4">
            {{ release.title }}
          </p>
          <p class="subtitle is-6">
            @vladzur
          </p>
        </div>
      </div>

      <div class="content">
        <ul
          v-for="store in release.stores"
          :key="store.name"
        >
          <li>
            <a
              :href="store.url"
              rel="noopener"
              target="_blank"
            >
              {{ store.name }}
            </a>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ResponsivePicture from '@/components/ResponsivePicture.vue';
import type { Release } from '@/types/content';

const props = defineProps<{ release: Release }>();

function handleClick(): void {
  const [firstStore] = props.release.stores;

  if (firstStore) {
    window.open(firstStore.url, '_blank', 'noopener');
  }
}
</script>
