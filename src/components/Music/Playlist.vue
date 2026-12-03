<template>
  <div class="card">
    <div class="card-image">
      <figure
        class="image is-square is-clickable"
        @click="handleClick"
      >
        <responsive-picture
          :base="playlist.image"
          :alt="`Portada de la playlist ${playlist.title}`"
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
            {{ playlist.title }}
          </p>
          <p class="subtitle is-6">
            @Spotify
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ResponsivePicture from '@/components/ResponsivePicture.vue';
import type { Playlist } from '@/types/content';

const props = defineProps<{ playlist: Playlist }>();

function handleClick(): void {
  window.open(props.playlist.url, '_blank', 'noopener');
}
</script>
