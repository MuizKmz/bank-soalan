<!-- src/views/modul/ModulDetailView.vue -->
<template>
  <div class="modul-detail">
    <div class="bg-white rounded-lg shadow">
      <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h2 class="text-xl font-semibold text-gray-800">Module Details</h2>
        <router-link to="/dashboard/moduls">
          <button class="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition">
            Back to List
          </button>
        </router-link>
      </div>

      <div v-if="modul" class="p-6">
        <div class="grid grid-cols-2 gap-4 border border-gray-200 rounded">
          <div class="p-4 border-r border-b border-gray-200 bg-gray-50">
            <span class="font-semibold text-gray-700">Code</span>
          </div>
          <div class="p-4 border-b border-gray-200">
            {{ modul.kod }}
          </div>
          
          <div class="p-4 border-r border-b border-gray-200 bg-gray-50">
            <span class="font-semibold text-gray-700">Name</span>
          </div>
          <div class="p-4 border-b border-gray-200">
            {{ modul.nama }}
          </div>
          
          <div class="p-4 border-r border-b border-gray-200 bg-gray-50">
            <span class="font-semibold text-gray-700">Learning Outcome</span>
          </div>
          <div class="p-4 border-b border-gray-200">
            {{ modul.learningOutcome }}
          </div>
          
          <div class="p-4 border-r border-gray-200 bg-gray-50">
            <span class="font-semibold text-gray-700">Credit</span>
          </div>
          <div class="p-4 border-gray-200">
            {{ modul.kredit?.jumlahKredit }}
          </div>
          
          <div class="p-4 border-r bg-gray-50">
            <span class="font-semibold text-gray-700">Pensijilan</span>
          </div>
          <div class="p-4">
            {{ modul.pensijilan?.jenis }}
          </div>
        </div>

        <div class="my-6 border-t border-gray-200"></div>

        <h3 class="text-lg font-semibold text-gray-800 mb-4">Assigned Lecturers</h3>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lecturer Name</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="assignment in modul.assignments" :key="assignment.id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ assignment.user.nama }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ assignment.user.email }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ assignment.user.role }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-else class="p-12 text-center text-gray-500">
        <p>Module not found</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import apiClient from '@/api/client'

const route = useRoute()
const modul = ref(null)
const loading = ref(false)

const fetchModul = async () => {
  loading.value = true
  try {
    const response = await apiClient.get(`/moduls/${route.params.id}`)
    modul.value = response.data
  } catch (error: any) {
    const errorMessage = error?.response?.data?.message || 'Failed to fetch module'
    alert(Array.isArray(errorMessage) ? errorMessage.join(', ') : errorMessage)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchModul()
})
</script>

<style scoped>
.modul-detail {
  width: 100%;
}
</style>
