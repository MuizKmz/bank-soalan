<!-- src/views/master-data/KursusListView.vue -->
<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold text-gray-800">Kursus Management</h1>
      <button
        @click="showModal = true"
        class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        + Add Course
      </button>
    </div>

    <div class="bg-white rounded-lg shadow overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">NOSS</th>
            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="kursus in kursusList" :key="kursus.id">
            <td class="px-6 py-4 text-sm font-medium">{{ kursus.kod }}</td>
            <td class="px-6 py-4 text-sm">{{ kursus.nama }}</td>
            <td class="px-6 py-4 text-sm">{{ kursus.noss?.kod }}</td>
            <td class="px-6 py-4 text-sm text-right">
              <button @click="editItem(kursus)" class="text-blue-600 hover:text-blue-800 mr-2">Edit</button>
              <button @click="deleteItem(kursus.id)" class="text-red-600 hover:text-red-800">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal -->
    <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click.self="closeModal">
      <div class="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 class="text-xl font-bold mb-4">{{ editMode ? 'Edit' : 'Create' }} Course</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-1">Code</label>
            <input v-model="form.kod" class="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Name</label>
            <input v-model="form.nama" class="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">NOSS</label>
            <select v-model="form.nossId" class="w-full px-3 py-2 border rounded-lg">
              <option value="">Select NOSS</option>
              <option v-for="noss in nossList" :key="noss.id" :value="noss.id">{{ noss.kod }} - {{ noss.nama }}</option>
            </select>
          </div>
        </div>
        <div class="flex justify-end space-x-2 mt-6">
          <button @click="closeModal" class="px-4 py-2 bg-gray-100 rounded-lg">Cancel</button>
          <button @click="save" class="px-4 py-2 bg-blue-600 text-white rounded-lg">Save</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import apiClient from '@/api/client'

const kursusList = ref<any[]>([])
const nossList = ref<any[]>([])
const showModal = ref(false)
const editMode = ref(false)
const form = ref({ kod: '', nama: '', nossId: '', id: '' })

const load = async () => {
  const [kursusRes, nossRes] = await Promise.all([
    apiClient.get('/kursus'),
    apiClient.get('/noss')
  ])
  kursusList.value = kursusRes.data.data || kursusRes.data
  nossList.value = nossRes.data.data || nossRes.data
}

const editItem = (item: any) => {
  form.value = { ...item }
  editMode.value = true
  showModal.value = true
}

const save = async () => {
  try {
    if (editMode.value) {
      await apiClient.put(`/kursus/${form.value.id}`, {
        kod: form.value.kod,
        nama: form.value.nama,
        nossId: form.value.nossId,
      })
    } else {
      await apiClient.post('/kursus', {
        kod: form.value.kod,
        nama: form.value.nama,
        nossId: form.value.nossId,
      })
    }
    closeModal()
    load()
  } catch (error: any) {
    const errorMessage = error?.response?.data?.message || 'Failed to save'
    alert(Array.isArray(errorMessage) ? errorMessage.join(', ') : errorMessage)
  }
}

const deleteItem = async (id: string) => {
  if (!confirm('Delete this course?')) return
  
  try {
    await apiClient.delete(`/kursus/${id}`)
    load()
  } catch (error: any) {
    console.error('Failed to delete course:', error)
    const errorMessage = error?.response?.data?.message || 'Failed to delete course'
    alert(errorMessage)
  }
}

const closeModal = () => {
  showModal.value = false
  editMode.value = false
  form.value = { kod: '', nama: '', nossId: '', id: '' }
}

onMounted(load)
</script>
