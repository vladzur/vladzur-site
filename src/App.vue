<template>
  <nav-menu />
  <section>
    <router-view />
  </section>
</template>

<script setup lang="ts">
import NavMenu from '@/components/NavMenu.vue';
</script>

<style lang="scss">
@use "./assets/scss/app.scss";
</style>
