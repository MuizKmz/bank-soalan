<!-- src/components/StatCard.vue -->
<template>
  <div :class="['card border-l-4 hover:shadow-lg transition-shadow', colorClass]">
    <div class="flex items-center justify-between">
      <div>
        <p class="text-gray-600 dark:text-gray-400 text-sm font-medium">{{ title }}</p>
        <p class="text-3xl font-bold text-gray-900 dark:text-white mt-1">{{ value }}</p>
      </div>
      <div class="text-4xl">{{ icon }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    title: string
    value: number | string
    icon?: string
    color?: string
  }>(),
  {
    icon: '📊',
    color: 'bg-blue-500'
  }
)

const colorClass = computed(() => {
  const colors: Record<string, string> = {
    'bg-blue-500': 'border-blue-500',
    'bg-green-500': 'border-green-500',
    'bg-red-500': 'border-red-500',
    'bg-yellow-500': 'border-yellow-500',
  }
  return colors[props.color] || 'border-blue-500'
})
</script>
