<!-- src/components/jsu/JsuWizardStep3.vue -->
<template>
  <div class="p-6">
    <h3 class="text-lg font-semibold mb-4">Step 3: Configure Difficulty & Skills per Topic</h3>
    
    <div class="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
      <p class="text-sm text-blue-800">
        For each topic with questions, distribute them by difficulty level and skill category.
        Both distributions must sum to the topic's total questions.
      </p>
    </div>

    <div class="space-y-6">
      <div 
        v-for="topic in activeTopics" 
        :key="topic.id"
        class="border border-gray-300 rounded-lg p-4"
        :class="topic.configured ? 'bg-green-50 border-green-300' : 'bg-yellow-50 border-yellow-300'"
      >
        <div class="flex items-center justify-between mb-4">
          <h4 class="font-semibold text-gray-900">
            {{ topic.nama }}
            <span class="ml-2 text-sm text-gray-600">({{ topic.bilSoalan }} questions)</span>
          </h4>
          <span v-if="topic.configured" class="text-green-600 font-medium">✓ Configured</span>
          <span v-else class="text-yellow-600 font-medium">⚠ Incomplete</span>
        </div>

        <div class="grid md:grid-cols-2 gap-6">
          <!-- Aras Kesukaran -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Aras Kesukaran (Difficulty Level)
            </label>
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <label class="text-sm text-gray-600">Rendah (Easy):</label>
                <input
                  type="number"
                  min="0"
                  :max="topic.bilSoalan"
                  :value="topic.kesukaran.rendah"
                  @input="updateKesukaran(topic.id, 'rendah', ($event.target as HTMLInputElement).value)"
                  class="w-20 px-2 py-1 border border-gray-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div class="flex items-center justify-between">
                <label class="text-sm text-gray-600">Sederhana (Medium):</label>
                <input
                  type="number"
                  min="0"
                  :max="topic.bilSoalan"
                  :value="topic.kesukaran.sederhana"
                  @input="updateKesukaran(topic.id, 'sederhana', ($event.target as HTMLInputElement).value)"
                  class="w-20 px-2 py-1 border border-gray-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div class="flex items-center justify-between">
                <label class="text-sm text-gray-600">Tinggi (Hard):</label>
                <input
                  type="number"
                  min="0"
                  :max="topic.bilSoalan"
                  :value="topic.kesukaran.tinggi"
                  @input="updateKesukaran(topic.id, 'tinggi', ($event.target as HTMLInputElement).value)"
                  class="w-20 px-2 py-1 border border-gray-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div class="pt-2 border-t border-gray-300 flex justify-between items-center">
                <span class="text-sm font-medium">Total:</span>
                <span 
                  class="font-bold"
                  :class="topic.kesukaranTotal === topic.bilSoalan ? 'text-green-600' : 'text-red-600'"
                >
                  {{ topic.kesukaranTotal }} / {{ topic.bilSoalan }}
                </span>
              </div>
            </div>
          </div>

          <!-- Keterampilan -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Keterampilan (Skills)
            </label>
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <label class="text-sm text-gray-600">Fakta/Teori:</label>
                <input
                  type="number"
                  min="0"
                  :max="topic.bilSoalan"
                  :value="topic.keterampilan.faktaTeori"
                  @input="updateKeterampilan(topic.id, 'faktaTeori', ($event.target as HTMLInputElement).value)"
                  class="w-20 px-2 py-1 border border-gray-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div class="flex items-center justify-between">
                <label class="text-sm text-gray-600">Prosedur:</label>
                <input
                  type="number"
                  min="0"
                  :max="topic.bilSoalan"
                  :value="topic.keterampilan.prosedur"
                  @input="updateKeterampilan(topic.id, 'prosedur', ($event.target as HTMLInputElement).value)"
                  class="w-20 px-2 py-1 border border-gray-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div class="flex items-center justify-between">
                <label class="text-sm text-gray-600">Sikap:</label>
                <input
                  type="number"
                  min="0"
                  :max="topic.bilSoalan"
                  :value="topic.keterampilan.sikap"
                  @input="updateKeterampilan(topic.id, 'sikap', ($event.target as HTMLInputElement).value)"
                  class="w-20 px-2 py-1 border border-gray-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div class="pt-2 border-t border-gray-300 flex justify-between items-center">
                <span class="text-sm font-medium">Total:</span>
                <span 
                  class="font-bold"
                  :class="topic.keterampilانTotal === topic.bilSoalan ? 'text-green-600' : 'text-red-600'"
                >
                  {{ topic.keterampilانTotal }} / {{ topic.bilSoalan }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!allConfigured" class="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
      <p class="text-yellow-800">
        ⚠ Please configure all topics. Each topic must have:
        <span class="block ml-4">• Difficulty levels summing to {{ activeTopics.length > 0 ? 'topic questions' : 'N/A' }}</span>
        <span class="block ml-4">• Skills summing to {{ activeTopics.length > 0 ? 'topic questions' : 'N/A' }}</span>
      </p>
    </div>

    <div class="mt-6 flex justify-between">
      <button
        @click="$emit('back')"
        class="px-6 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition"
      >
        ← Back
      </button>
      <button
        @click="$emit('next')"
        :disabled="!allConfigured"
        class="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        Next: Preview & Submit →
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Topic {
  id: string
  nama: string
  bilSoalan: number
  pemberat: number
  kesukaran: {
    rendah: number
    sederhana: number
    tinggi: number
  }
  keterampilan: {
    faktaTeori: number
    prosedur: number
    sikap: number
  }
  kesukaranTotal: number
  keterampilانTotal: number
  configured: boolean
}

interface Props {
  topics: Topic[]
}

const props = defineProps<Props>()
const emit = defineEmits(['update:topics', 'back', 'next'])

const activeTopics = computed(() => {
  return props.topics.filter(topic => topic.bilSoalan > 0)
})

const allConfigured = computed(() => {
  return activeTopics.value.length > 0 && activeTopics.value.every(topic => topic.configured)
})

const updateKesukaran = (topicId: string, level: 'rendah' | 'sederhana' | 'tinggi', value: string) => {
  const num = parseInt(value) || 0
  const updatedTopics = props.topics.map(topic => {
    if (topic.id === topicId) {
      const kesukaran = { ...topic.kesukaran, [level]: num }
      const kesukaranTotal = kesukaran.rendah + kesukaran.sederhana + kesukaran.tinggi
      const configured = kesukaranTotal === topic.bilSoalan && topic.keterampilانTotal === topic.bilSoalan
      return { ...topic, kesukaran, kesukaranTotal, configured }
    }
    return topic
  })
  emit('update:topics', updatedTopics)
}

const updateKeterampilan = (topicId: string, skill: 'faktaTeori' | 'prosedur' | 'sikap', value: string) => {
  const num = parseInt(value) || 0
  const updatedTopics = props.topics.map(topic => {
    if (topic.id === topicId) {
      const keterampilan = { ...topic.keterampilan, [skill]: num }
      const keterampilانTotal = keterampilan.faktaTeori + keterampilan.prosedur + keterampilan.sikap
      const configured = topic.kesukaranTotal === topic.bilSoalan && keterampilانTotal === topic.bilSoalan
      return { ...topic, keterampilan, keterampilانTotal, configured }
    }
    return topic
  })
  emit('update:topics', updatedTopics)
}
</script>
