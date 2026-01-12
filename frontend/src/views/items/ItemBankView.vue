<!-- src/views/items/ItemBankView.vue -->
<template>
  <div class="bg-white rounded-lg shadow">
    <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
      <h2 class="text-xl font-semibold text-gray-800">Item Bank</h2>
      <button class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
        + Add Question
      </button>
    </div>
    <div class="p-12 text-center text-gray-500">
      <p>No items found. Create your first question!</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
</script>
