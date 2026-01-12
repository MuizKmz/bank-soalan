<!-- src/views/master-data/TopicsListView.vue -->
<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-6">Topics Management</h1>

    <!-- Module Selector -->
    <div class="mb-4">
      <label class="block text-sm font-medium mb-2">Select Module</label>
      <select v-model="selectedModulId" @change="loadTopics" class="px-4 py-2 border rounded-lg">
        <option value="">-- Select Module --</option>
        <option v-for="mod in modules" :key="mod.id" :value="mod.id">
          {{ mod.kod }} - {{ mod.nama }} ({{ mod.kredit?.bilanganSoalan }} questions)
        </option>
      </select>
    </div>

    <div v-if="selectedModulId && selectedModule">
      <div class="flex justify-between items-center mb-4">
        <div class="space-y-1">
          <p class="text-sm text-gray-600">
            Total Questions: <span class="font-bold">{{ totalQuestions }} / {{ selectedModule.kredit?.bilanganSoalan }}</span>
            <span :class="totalQuestions === selectedModule.kredit?.bilanganSoalan ? 'text-green-600' : 'text-orange-600'" class="ml-2">
              ({{ totalQuestions === selectedModule.kredit?.bilanganSoalan ? 'Complete' : `${selectedModule.kredit?.bilanganSoalan - totalQuestions} remaining` }})
            </span>
          </p>
          <p class="text-sm text-gray-600">
            Total Weightage: <span :class="totalWeight === 100 ? 'text-green-600' : 'text-orange-600'" class="font-bold">{{ totalWeight.toFixed(2) }}%</span>
          </p>
        </div>
        <button 
          @click="showModal = true" 
          :disabled="totalQuestions >= selectedModule.kredit?.bilanganSoalan"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          + Add Topic
        </button>
      </div>

      <div class="bg-white rounded-lg shadow">
        <table class="min-w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Topic Name</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Type</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Questions</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Weightage (%)</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="topics.length === 0">
              <td colspan="6" class="px-6 py-8 text-center text-gray-500">
                No topics created yet. Click "Add Topic" to get started.
              </td>
            </tr>
            <tr v-for="topic in topics" :key="topic.id" class="border-t hover:bg-gray-50">
              <td class="px-6 py-4 text-sm">{{ topic.kod || '-' }}</td>
              <td class="px-6 py-4">{{ topic.nama }}</td>
              <td class="px-6 py-4 text-center">
                <span class="px-2 py-1 rounded text-xs font-medium" :class="{
                  'bg-blue-100 text-blue-800': topic.jenisSoalan === 'OBJEKTIF',
                  'bg-green-100 text-green-800': topic.jenisSoalan === 'SUBJEKTIF',
                  'bg-purple-100 text-purple-800': topic.jenisSoalan === 'ESEI'
                }">
                  {{ topic.jenisSoalan }}
                </span>
              </td>
              <td class="px-6 py-4 text-center font-medium">{{ topic.bilSoalan || 0 }}</td>
              <td class="px-6 py-4 text-center">{{ topic.pemberat?.toFixed(2) || 0 }}%</td>
              <td class="px-6 py-4 text-right">
                <button @click="deleteItem(topic.id)" class="text-red-600 hover:text-red-800 transition">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add Topic Modal -->
    <AddTopicModal
      v-if="showModal"
      :selectedModule="selectedModule"
      :existingTopics="topics"
      @close="closeModal"
      @saved="handleTopicSaved"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import apiClient from '@/api/client'
import AddTopicModal from '@/components/master-data/AddTopicModal.vue'

const modules = ref<any[]>([])
const topics = ref<any[]>([])
const selectedModulId = ref('')
const showModal = ref(false)

const selectedModule = computed(() => {
  return modules.value.find(m => m.id === selectedModulId.value)
})

const totalQuestions = computed(() => topics.value.reduce((sum, t) => sum + (t.bilSoalan || 0), 0))
const totalWeight = computed(() => topics.value.reduce((sum, t) => sum + (t.pemberat || 0), 0))

const loadModules = async () => {
  const res = await apiClient.get('/moduls')
  modules.value = res.data.data || res.data
}

const loadTopics = async () => {
  if (!selectedModulId.value) return
  try {
    const res = await apiClient.get(`/topik/modul/${selectedModulId.value}`)
    // API returns {topics: [...], totalWeight, isComplete}
    topics.value = res.data.topics || []
    console.log('Loaded topics:', topics.value)
  } catch (error) {
    console.error('Failed to load topics:', error)
    topics.value = []
  }
}

const handleTopicSaved = () => {
  loadTopics()
}

const deleteItem = async (id: string) => {
  if (!confirm('Delete this topic?')) return
  
  try {
    await apiClient.delete(`/topik/${id}`)
    loadTopics()
  } catch (error: any) {
    console.error('Failed to delete topic:', error)
    const errorMessage = error?.response?.data?.message || 'Failed to delete topic'
    alert(errorMessage)
  }
}

const closeModal = () => {
  showModal.value = false
}

onMounted(loadModules)
</script>
