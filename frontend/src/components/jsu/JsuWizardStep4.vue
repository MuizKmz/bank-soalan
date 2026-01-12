<!-- src/components/jsu/JsuWizardStep4.vue -->
<template>
  <div class="p-6">
    <h3 class="text-lg font-semibold mb-4">Step 4: Preview & Submit</h3>
    
    <div class="mb-4 p-4 bg-green-50 border border-green-200 rounded-md">
      <h4 class="font-semibold text-green-800 mb-2">JSU Summary</h4>
      <div class="grid md:grid-cols-2 gap-4 text-sm">
        <div><span class="font-medium">Name:</span> {{ jsuName }}</div>
        <div><span class="font-medium">Type:</span> {{ jsuType }}</div>
        <div><span class="font-medium">Module:</span> {{ moduleName }}</div>
        <div><span class="font-medium">Total Questions:</span> {{ totalQuestions }}</div>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="min-w-full bg-white border border-gray-300">
        <thead class="bg-gray-100">
          <tr>
            <th rowspan="2" class="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b border-r">No.</th>
            <th rowspan="2" class="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b border-r">Topic</th>
            <th rowspan="2" class="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b border-r">Pemberat (%)</th>
            <th rowspan="2" class="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b border-r">Bil. Soalan</th>
            <th colspan="3" class="px-4 py-2 text-center text-sm font-semibold text-gray-700 border-b border-r">Aras Kesukaran</th>
            <th colspan="3" class="px-4 py-2 text-center text-sm font-semibold text-gray-700 border-b">Keterampilan</th>
          </tr>
          <tr>
            <th class="px-2 py-2 text-center text-xs font-medium text-gray-600 border-b border-r">R</th>
            <th class="px-2 py-2 text-center text-xs font-medium text-gray-600 border-b border-r">S</th>
            <th class="px-2 py-2 text-center text-xs font-medium text-gray-600 border-b border-r">T</th>
            <th class="px-2 py-2 text-center text-xs font-medium text-gray-600 border-b border-r">F</th>
            <th class="px-2 py-2 text-center text-xs font-medium text-gray-600 border-b border-r">P</th>
            <th class="px-2 py-2 text-center text-xs font-medium text-gray-600 border-b">S</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(topic, index) in activeTopics" :key="topic.id" class="hover:bg-gray-50">
            <td class="px-4 py-3 border-b border-r text-sm">{{ index + 1 }}</td>
            <td class="px-4 py-3 border-b border-r text-sm">{{ topic.nama }}</td>
            <td class="px-4 py-3 border-b border-r text-center text-sm font-medium">{{ topic.pemberat.toFixed(1) }}</td>
            <td class="px-4 py-3 border-b border-r text-center text-sm font-bold">{{ topic.bilSoalan }}</td>
            <td class="px-2 py-3 border-b border-r text-center text-sm">{{ topic.kesukaran.rendah }}</td>
            <td class="px-2 py-3 border-b border-r text-center text-sm">{{ topic.kesukaran.sederhana }}</td>
            <td class="px-2 py-3 border-b border-r text-center text-sm">{{ topic.kesukaran.tinggi }}</td>
            <td class="px-2 py-3 border-b border-r text-center text-sm">{{ topic.keterampilan.faktaTeori }}</td>
            <td class="px-2 py-3 border-b border-r text-center text-sm">{{ topic.keterampilan.prosedur }}</td>
            <td class="px-2 py-3 border-b text-center text-sm">{{ topic.keterampilan.sikap }}</td>
          </tr>
        </tbody>
        <tfoot class="bg-gray-50">
          <tr>
            <td colspan="2" class="px-4 py-3 text-right font-semibold text-gray-700 border-t border-r">TOTAL:</td>
            <td class="px-4 py-3 text-center font-bold text-green-600 border-t border-r">100.0</td>
            <td class="px-4 py-3 text-center font-bold text-green-600 border-t border-r">{{ totalQuestions }}</td>
            <td class="px-2 py-3 text-center font-medium border-t border-r">{{ totalKesukaran.rendah }}</td>
            <td class="px-2 py-3 text-center font-medium border-t border-r">{{ totalKesukaran.sederhana }}</td>
            <td class="px-2 py-3 text-center font-medium border-t border-r">{{ totalKesukaran.tinggi }}</td>
            <td class="px-2 py-3 text-center font-medium border-t border-r">{{ totalKeterampilan.faktaTeori }}</td>
            <td class="px-2 py-3 text-center font-medium border-t border-r">{{ totalKeterampilan.prosedur }}</td>
            <td class="px-2 py-3 text-center font-medium border-t">{{ totalKeterampilan.sikap }}</td>
          </tr>
        </tfoot>
      </table>
    </div>

    <div v-if="error" class="mt-4 p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
      {{ error }}
    </div>

    <div v-if="submitting" class="mt-4 text-center py-4 text-gray-500">
      Submitting JSU...
    </div>

    <div class="mt-6 flex justify-between">
      <button
        @click="$emit('back')"
        :disabled="submitting"
        class="px-6 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition disabled:opacity-50"
      >
        ← Back
      </button>
      <div class="space-x-3">
        <button
          @click="$emit('submit', 'DRAFT')"
          :disabled="submitting"
          class="px-6 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition disabled:opacity-50"
        >
          Save as Draft
        </button>
        <button
          @click="$emit('submit', 'APPROVED')"
          :disabled="submitting"
          class="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition disabled:opacity-50"
        >
          Submit (Approved)
        </button>
      </div>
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
}

interface Props {
  topics: Topic[]
  jsuName: string
  jsuType: string
  moduleName: string
  submitting: boolean
  error: string
}

const props = defineProps<Props>()
defineEmits(['back', 'submit'])

const activeTopics = computed(() => {
  return props.topics.filter(topic => topic.bilSoalan > 0)
})

const totalQuestions = computed(() => {
  return activeTopics.value.reduce((sum, topic) => sum + topic.bilSoalan, 0)
})

const totalKesukaran = computed(() => {
  return activeTopics.value.reduce((acc, topic) => ({
    rendah: acc.rendah + topic.kesukaran.rendah,
    sederhana: acc.sederhana + topic.kesukaran.sederhana,
    tinggi: acc.tinggi + topic.kesukaran.tinggi
  }), { rendah: 0, sederhana: 0, tinggi: 0 })
})

const totalKeterampilan = computed(() => {
  return activeTopics.value.reduce((acc, topic) => ({
    faktaTeori: acc.faktaTeori + topic.keterampilan.faktaTeori,
    prosedur: acc.prosedur + topic.keterampilan.prosedur,
    sikap: acc.sikap + topic.keterampilan.sikap
  }), { faktaTeori: 0, prosedur: 0, sikap: 0 })
})
</script>
