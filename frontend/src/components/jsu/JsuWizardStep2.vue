<!-- src/components/jsu/JsuWizardStep2.vue -->
<template>
  <div class="p-6">
    <h3 class="text-lg font-semibold mb-4">Step 2: Set Question Distribution</h3>
    
    <div class="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
      <div class="flex justify-between items-center">
        <div>
          <span class="font-medium">Target Total Questions:</span>
          <span class="ml-2 text-lg font-bold text-blue-600">
            {{ targetTotal }}
          </span>
          <span v-if="multiplier === 2" class="ml-2 text-sm text-purple-600">
            ({{ targetTotal / 2 }} × 2 for Individu)
          </span>
        </div>
        <div>
          <span class="font-medium">Current Total:</span>
          <span 
            class="ml-2 text-lg font-bold"
            :class="totalBilSoalan === targetTotal ? 'text-green-600' : 'text-orange-600'"
          >
            {{ totalBilSoalan }}
          </span>
          <span v-if="totalBilSoalan === targetTotal" class="ml-2 text-green-600">✓</span>
        </div>
      </div>
    </div>

    <div v-if="topics.length === 0" class="p-8 text-center bg-yellow-50 border border-yellow-200 rounded-md">
      <p class="text-yellow-800 text-lg mb-2">⚠️ No topics found for this module</p>
      <p class="text-yellow-700 text-sm mb-4">
        You can add topics here or go to <strong>Master Data > Topics</strong>
      </p>
      <button
        @click="showAddTopicModal = true"
        class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
      >
        + Add Topic
      </button>
    </div>

    <div v-else class="overflow-x-auto">
      <div class="mb-3 flex justify-end">
        <button
          @click="showAddTopicModal = true"
          class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm"
        >
          + Add Topic
        </button>
      </div>
      <table class="min-w-full bg-white border border-gray-300">
        <thead class="bg-gray-100">
          <tr>
            <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">No.</th>
            <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Topic Name</th>
            <th class="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b">Type</th>
            <th class="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b">Bil. Soalan</th>
            <th class="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b">Pemberat (%)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(topic, index) in topics" :key="topic.id" class="hover:bg-gray-50">
            <td class="px-4 py-3 border-b text-sm">{{ index + 1 }}</td>
            <td class="px-4 py-3 border-b text-sm">{{ topic.nama }}</td>
            <td class="px-4 py-3 border-b text-center">
              <span 
                class="px-2 py-1 text-xs font-medium rounded"
                :class="{
                  'bg-blue-100 text-blue-800': topic.jenisSoalan === 'OBJEKTIF',
                  'bg-green-100 text-green-800': topic.jenisSoalan === 'SUBJEKTIF',
                  'bg-purple-100 text-purple-800': topic.jenisSoalan === 'ESEI'
                }"
              >
                {{ topic.jenisSoalan }}
              </span>
            </td>
            <td class="px-4 py-3 border-b text-center font-medium text-gray-700">
              {{ topic.bilSoalan }}
            </td>
            <td class="px-4 py-3 border-b text-center font-medium" :class="topic.pemberat > 0 ? 'text-blue-600' : 'text-gray-400'">
              {{ topic.pemberat.toFixed(1) }}%
            </td>
          </tr>
        </tbody>
        <tfoot class="bg-gray-50">
          <tr>
            <td colspan="3" class="px-4 py-3 text-right font-semibold text-gray-700">TOTAL:</td>
            <td class="px-4 py-3 text-center font-bold" :class="totalBilSoalan === targetTotal ? 'text-green-600' : 'text-orange-600'">
              {{ totalBilSoalan }}
            </td>
            <td class="px-4 py-3 text-center font-bold" :class="totalPemberat === 100 ? 'text-green-600' : 'text-orange-600'">
              {{ totalPemberat.toFixed(1) }}%
            </td>
          </tr>
        </tfoot>
      </table>
    </div>

    <div v-if="!isValid" class="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
      <p class="text-yellow-800">
        ⚠ Please ensure:
        <span v-if="totalBilSoalan !== targetTotal" class="block ml-4">• Total questions = {{ targetTotal }}</span>
        <span v-if="Math.abs(totalPemberat - 100) > 0.1" class="block ml-4">• Total pemberat = 100%</span>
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
        :disabled="!isValid"
        class="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        Next: Configure Details →
      </button>
    </div>

    <!-- Add Topic Modal - Using imported component -->
    <AddTopicModal
      v-if="showAddTopicModal"
      :selected-module="selectedModule"
      :existing-topics="topics"
      @close="showAddTopicModal = false"
      @saved="handleTopicSaved"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import AddTopicModal from '@/components/master-data/AddTopicModal.vue'

interface Topic {
  id: string
  nama: string
  jenisSoalan: string
  bilSoalan: number
  pemberat: number
}

interface Props {
  topics: Topic[]
  targetTotal: number
  multiplier: number
  modulId?: string
  selectedModule?: any
}

const props = defineProps<Props>()
const emit = defineEmits(['update:topics', 'back', 'next', 'topicAdded'])

// Modal state
const showAddTopicModal = ref(false)

const handleTopicSaved = async () => {
  // Reload topics from the parent component
  emit('topicAdded')
}

const totalBilSoalan = computed(() => {
  return props.topics.reduce((sum, topic) => sum + topic.bilSoalan, 0)
})

const totalPemberat = computed(() => {
  return props.topics.reduce((sum, topic) => sum + topic.pemberat, 0)
})

const isValid = computed(() => {
  return totalBilSoalan.value === props.targetTotal && Math.abs(totalPemberat.value - 100) < 0.1
})
</script>
