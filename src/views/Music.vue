<template>
  <div class="container">
    <span>Releases</span>
    <div class="columns">
      <div
        v-for="release in releases"
        :key="release.title"
        class="column"
      >
        <release :release="release" />
      </div>
    </div>
    <span>Playlists</span>
    <div class="columns">
      <div
        v-for="playlist in playlists"
        :key="playlist.title"
        class="column"
      >
        <playlist :playlist="playlist" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useHead } from '@unhead/vue';
import Playlist from '@/components/Music/Playlist.vue';
import Release from '@/components/Music/Release.vue';
import { playlists } from '@/data/playlists';
import { releases } from '@/data/releases';

const description = 'Releases and playlists by Vladzur: drone, dark ambient and experimental electronic music.';

useHead({
  title: 'Music — Vladzur',
  link: [{ rel: 'canonical', href: 'https://vladzur.com/music' }],
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: 'Music — Vladzur' },
    { property: 'og:description', content: description },
    { property: 'og:url', content: 'https://vladzur.com/music' },
    { name: 'twitter:title', content: 'Music — Vladzur' },
    { name: 'twitter:description', content: description },
    { name: 'twitter:url', content: 'https://vladzur.com/music' },
  ],
});
</script>
