<template>
  <nav
    class="navbar is-dark"
    role="navigation"
    aria-label="main navigation"
  >
    <div class="navbar-brand">
      <div class="navbar-item">
        <img
          src="/img/vladzur-logo-344.webp"
          alt="Vladzur logo"
          width="271"
          height="28"
        >
      </div>
      <a
        role="button"
        class="navbar-burger"
        aria-label="menu"
        :aria-expanded="isMobile"
        aria-controls="navbarBasicExample"
        data-target="navbarBasicExample"
        :class="{ 'is-active': isMobile }"
        @click="isMobile = !isMobile"
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </a>
    </div>

    <div
      id="navbarBasicExample"
      class="navbar-menu"
      :class="{ 'is-active': isMobile }"
    >
      <div class="navbar-start">
        <router-link
          class="navbar-item"
          active-class="is-active"
          to="/"
          @click="isMobile = false"
        >Home</router-link>

        <router-link
          class="navbar-item"
          active-class="is-active"
          to="/music"
          @click="isMobile = false"
        >Music</router-link>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const isMobile = ref(false);
</script>
