<!-- src/views/master-data/NossListView.vue -->
<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold text-gray-800">NOSS Management</h1>
      <button
        @click="showCreateModal = true"
        class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
      >
        + Add NOSS
      </button>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-lg shadow overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="noss in nossList" :key="noss.id" class="hover:bg-gray-50">
            <td class="px-6 py-4 text-sm font-medium text-gray-900">{{ noss.kod }}</td>
            <td class="px-6 py-4 text-sm text-gray-700">{{ noss.nama }}</td>
            <td class="px-6 py-4 text-sm text-gray-500">{{ formatDate(noss.createdAt) }}</td>
            <td class="px-6 py-4 text-sm text-right space-x-2">
              <button
                @click="editNoss(noss)"
                class="text-blue-600 hover:text-blue-800"
              >
                Edit
              </button>
              <button
                @click="deleteNoss(noss.id)"
                class="text-red-600 hover:text-red-800"
              >
                Delete
              </button>
            </td>
          </tr>
          <tr v-if="nossList.length === 0">
            <td colspan="4" class="px-6 py-8 text-center text-gray-500">
              No NOSS records found
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Create/Edit Modal -->
    <div
      v-if="showCreateModal || showEditModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="closeModal"
    >
      <div class="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 class="text-xl font-bold mb-4">{{ showEditModal ? 'Edit NOSS' : 'Create NOSS' }}</h2>
        
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Code</label>
            <input
              v-model="formData.kod"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., NOSS-2019-01"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              v-model="formData.nama"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Teknologi Maklumat & Komunikasi"
            />
          </div>
        </div>

        <div class="flex justify-end space-x-2 mt-6">
          <button
            @click="closeModal"
            class="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            @click="showEditModal ? updateNoss() : createNoss()"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            {{ showEditModal ? 'Update' : 'Create' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import apiClient from '@/api/client'

const nossList = ref<any[]>([])
const showCreateModal = ref(false)
const showEditModal = ref(false)
const formData = ref({ kod: '', nama: '', id: '' })

const loadNoss = async () => {
  try {
    const response = await apiClient.get('/noss')
    nossList.value = response.data.data || response.data
  } catch (error) {
    console.error('Failed to load NOSS:', error)
  }
}

const createNoss = async () => {
  try {
    await apiClient.post('/noss', {
      kod: formData.value.kod,
      nama: formData.value.nama,
    })
    closeModal()
    loadNoss()
  } catch (error) {
    console.error('Failed to create NOSS:', error)
    alert('Failed to create NOSS')
  }
}

const editNoss = (noss: any) => {
  formData.value = { ...noss }
  showEditModal.value = true
}

const updateNoss = async () => {
  try {
    await apiClient.put(`/noss/${formData.value.id}`, {
      kod: formData.value.kod,
      nama: formData.value.nama,
    })
    closeModal()
    loadNoss()
  } catch (error) {
    console.error('Failed to update NOSS:', error)
    alert('Failed to update NOSS')
  }
}

const deleteNoss = async (id: string) => {
  if (!confirm('Are you sure you want to delete this NOSS?')) return
  
  try {
    await apiClient.delete(`/noss/${id}`)
    loadNoss()
  } catch (error: any) {
    console.error('Failed to delete NOSS:', error)
    const errorMessage = error?.response?.data?.message || 'Failed to delete NOSS'
    alert(errorMessage)
  }
}

const closeModal = () => {
  showCreateModal.value = false
  showEditModal.value = false
  formData.value = { kod: '', nama: '', id: '' }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-MY')
}

onMounted(() => {
  loadNoss()
})
</script>
