<!-- src/views/modul/ModulListView.vue -->
<template>
  <div class="modul-list">
    <div class="bg-white rounded-lg shadow">
      <div class="px-6 py-4 border-b border-gray-200">
        <div class="flex justify-between items-center">
          <h2 class="text-xl font-semibold text-gray-800">Module Management</h2>
          <router-link to="/dashboard/moduls/create">
            <button class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
              + Add Module
            </button>
          </router-link>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Learning Outcome</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Credit</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="modul in moduls" :key="modul.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ modul.kod }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ modul.nama }}</td>
              <td class="px-6 py-4 text-sm text-gray-900 max-w-md truncate">{{ modul.learningOutcome }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ modul.kredit?.jumlahKredit }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                <button
                  @click="handleEdit(modul)"
                  class="text-blue-600 hover:text-blue-900 mr-3"
                >
                  View
                </button>
                <button
                  @click="handleDelete(modul.id)"
                  class="text-red-600 hover:text-red-900"
                >
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="px-6 py-4 flex items-center justify-between border-t border-gray-200">
        <div class="text-sm text-gray-700">
          Showing {{ (currentPage - 1) * pageSize + 1 }} to {{ Math.min(currentPage * pageSize, total) }} of {{ total }} results
        </div>
        <div class="flex gap-2">
          <button
            @click="currentPage--"
            :disabled="currentPage === 1"
            class="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button
            @click="currentPage++"
            :disabled="currentPage * pageSize >= total"
            class="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import apiClient from '@/api/client'

const router = useRouter()
const moduls = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const loading = ref(false)

const fetchModuls = async () => {
  loading.value = true
  try {
    const skip = (currentPage.value - 1) * pageSize.value
    const response = await apiClient.get('/moduls', {
      params: { skip, take: pageSize.value }
    })
    moduls.value = response.data.data || response.data
    total.value = response.data.total || 0
  } catch (error: any) {
    const errorMessage = error?.response?.data?.message || 'Failed to fetch modules'
    alert(Array.isArray(errorMessage) ? errorMessage.join(', ') : errorMessage)
  } finally {
    loading.value = false
  }
}

const handleEdit = (modul: any) => {
  router.push(`/dashboard/moduls/${modul.id}`)
}

const handleDelete = (id: string) => {
  if (confirm('This will permanently delete the module. Continue?')) {
    apiClient.delete(`/moduls/${id}`)
      .then(() => {
        alert('Module deleted successfully')
        fetchModuls()
      })
      .catch((error: any) => {
        const errorMessage = error?.response?.data?.message || 'Delete failed'
        alert(Array.isArray(errorMessage) ? errorMessage.join(', ') : errorMessage)
      })
  }
}

watch(currentPage, () => {
  fetchModuls()
})

onMounted(() => {
  fetchModuls()
})
</script>

<style scoped>
.modul-list {
  width: 100%;
}
</style>
