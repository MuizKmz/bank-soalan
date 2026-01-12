<!-- src/App.vue -->
<template>
  <div id="app" class="min-h-screen bg-gray-50">
    <router-view />
  </div>
</template>

<script setup lang="ts">
// Tailwind CSS is configured globally
</script>

<style>
@import url('https://rsms.me/inter/inter.css');
html { font-family: 'Inter', system-ui, sans-serif; }

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
</style>

