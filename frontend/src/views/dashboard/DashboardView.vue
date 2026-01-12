<!-- src/views/dashboard/DashboardView.vue -->
<template>
  <div class="space-y-8">

    
    <!-- Stats Row -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <stat-card
        title="Total Modules"
        :value="stats.totalModules"
        icon="📚"
        color="bg-blue-500"
      />
      <stat-card
        title="JSU Sets"
        :value="stats.jsuSets"
        icon="📋"
        color="bg-green-500"
      />
      <stat-card
        title="Item Bank"
        :value="stats.itemBankCount"
        icon="📝"
        color="bg-red-500"
      />
      <stat-card
        title="Exam Sets"
        :value="stats.examSets"
        icon="📄"
        color="bg-yellow-500"
      />
    </div>

    <!-- Quick Actions -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="card">
        <h3 class="text-lg font-semibold mb-4 dark:text-white">Quick Actions</h3>
        <div class="space-y-2">
          <button
            v-if="hasRole('ADMIN')"
            @click="navigateTo('/dashboard/moduls')"
            class="btn-primary w-full text-left px-4 py-3"
          >
            📚 Manage Modules
          </button>
          <button
            v-if="hasRole('PEMBANGUN_JSU')"
            @click="navigateTo('/dashboard/jsu-builder')"
            class="btn-primary w-full text-left px-4 py-3"
          >
            📋 Build JSU
          </button>
          <button
            v-if="hasRole('PEMBANGUN_ITEM_SOALAN')"
            @click="navigateTo('/dashboard/item-bank')"
            class="btn-primary w-full text-left px-4 py-3"
          >
            ✏️ Create Items
          </button>
          <button
            v-if="hasRole('PENGAJAR_VALIDATOR')"
            @click="navigateTo('/dashboard/item-validation')"
            class="btn-primary w-full text-left px-4 py-3"
          >
            ✓ Review Items
          </button>
          <button
            v-if="hasRole('PEMBANGUN_SET_SOALAN')"
            @click="navigateTo('/dashboard/set-generator')"
            class="btn-primary w-full text-left px-4 py-3"
          >
            📝 Generate Sets
          </button>
        </div>
      </div>

      <div class="card">
        <h3 class="text-lg font-semibold mb-4 dark:text-white">System Status</h3>
        <div class="space-y-3">
          <div class="flex justify-between">
            <span class="text-gray-700 dark:text-gray-300">Database</span>
            <span class="text-green-600 dark:text-green-400 font-medium">Connected</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-700 dark:text-gray-300">API</span>
            <span class="text-green-600 dark:text-green-400 font-medium">Healthy</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-700 dark:text-gray-300">Users Online</span>
            <span class="font-medium dark:text-white">42</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onActivated } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import StatCard from '@/components/StatCard.vue'
import apiClient from '@/api/client'

const router = useRouter()
const authStore = useAuthStore()

const stats = ref({
  totalModules: 0,
  jsuSets: 0,
  itemBankCount: 0,
  examSets: 0
})

const loadStats = async () => {
  console.log('🔵 Dashboard loadStats called')
  console.log('🔵 Auth user:', authStore.user)
  try {
    // Load statistics
    const [modulesRes, jsuRes, itemsRes, setsRes] = await Promise.all([
      apiClient.get('/moduls?skip=0&take=1'),
      apiClient.get('/jsu-sets?skip=0&take=1'),
      apiClient.get('/items?skip=0&take=1'),
      apiClient.get('/exam-sets?skip=0&take=1')
    ])

    stats.value.totalModules = modulesRes.data.total || 0
    stats.value.jsuSets = jsuRes.data.total || 0
    stats.value.itemBankCount = itemsRes.data.total || 0
    stats.value.examSets = setsRes.data.total || 0
    console.log('🔵 Stats loaded:', stats.value)
  } catch (error) {
    console.error('❌ Failed to load stats:', error)
  }
}

console.log('🔵 DashboardView component loaded')

const hasRole = (role: string): boolean => {
  // SUPER_ADMIN can see everything
  if (authStore.user?.role === 'SUPER_ADMIN') {
    return true
  }
  return authStore.user?.role === role
}

const navigateTo = (path: string) => {
  router.push(path)
}

onMounted(() => {
  console.log('🔵 Dashboard onMounted')
  loadStats()
})

// Reload stats when component is reactivated (navigating back)
onActivated(() => {
  console.log('🔵 Dashboard onActivated')
  loadStats()
})
</script>

<style scoped></style>
