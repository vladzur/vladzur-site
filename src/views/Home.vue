<template>
  <section class="hero is-danger is-halfheight header-image">
    <div
      class="header-image__media"
      aria-hidden="true"
    >
      <responsive-picture
        base="/img/hero/vladzur-hero"
        alt=""
        :width="1920"
        :height="1040"
        sizes="100vw"
        :widths="[640, 1280, 1920]"
        loading="eager"
        fetchpriority="high"
      />
    </div>
    <div
      class="hero-body"
      @click="handleClick"
    >
      <div class="container">
        <p class="subtitle hero-subtitle">
          electronic - experimental - drone - dark ambient
        </p>
      </div>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <div class="columns">
        <div
          v-for="release in releases"
          :key="release.title"
          class="column"
        >
          <release :release="release" />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useHead } from '@unhead/vue';
import ResponsivePicture from '@/components/ResponsivePicture.vue';
import Release from '@/components/Music/Release.vue';
import { releases } from '@/data/releases';

const description = 'Vladzur official site, Drone music, Dark ambient, Experimental electronic music. Here you can find information about the latest releases, and other news.';

useHead({
  title: 'Vladzur — Drone / Dark Ambient',
  link: [{ rel: 'canonical', href: 'https://vladzur.com/' }],
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: 'Vladzur — Drone / Dark Ambient' },
    { property: 'og:description', content: description },
    { property: 'og:url', content: 'https://vladzur.com/' },
    { name: 'twitter:title', content: 'Vladzur — Drone / Dark Ambient' },
    { name: 'twitter:description', content: description },
    { name: 'twitter:url', content: 'https://vladzur.com/' },
  ],
});

function handleClick(): void {
  window.open(
    'https://open.spotify.com/artist/4OmG0CBF0fwStw2Hfl3eM9?si=hbHaOXtxSvG1C5i1EqPDvw',
    '_blank',
    'noopener',
  );
}
</script>

<style scoped>
.header-image {
  position: relative;
  overflow: hidden;
  background-color: #999;
}

.header-image__media {
  position: absolute;
  inset: 0;
}

.header-image__media :deep(picture),
.header-image__media :deep(img) {
  display: block;
  width: 100%;
  height: 100%;
}

.header-image__media :deep(img) {
  object-fit: cover;
}

.header-image .hero-body {
  position: relative;
  z-index: 1;
}

.hero-subtitle {
  color: #fff;
  text-align: right;
}
</style>
