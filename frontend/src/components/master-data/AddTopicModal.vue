<!-- src/components/master-data/AddTopicModal.vue -->
<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click.self="$emit('close')">
    <div class="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
      <h2 class="text-xl font-bold mb-4">Add Topic</h2>
      
      <div v-if="selectedModule" class="mb-4 p-3 bg-blue-50 border border-blue-200 rounded">
        <p class="text-sm text-gray-700">
          <span class="font-medium">Module:</span> {{ selectedModule.kod }} - {{ selectedModule.nama }}
        </p>
        <p class="text-sm text-gray-700 mt-1">
          <span class="font-medium">Pensijilan:</span> {{ selectedModule.pensijilan?.jenis }} 
          <span class="ml-2">Kredit: {{ selectedModule.kredit?.jumlahKredit }}</span>
        </p>
        <p class="text-sm text-gray-700 mt-1">
          <span class="font-medium">Total Questions:</span> {{ jsuRules ? totalJsuQuestions : selectedModule.kredit?.bilanganSoalan }}
        </p>
      </div>

      <!-- JSU Rules Info -->
      <div v-if="jsuRules" class="mb-4 p-3 bg-green-50 border border-green-200 rounded">
        <p class="text-sm font-medium text-gray-800 mb-2">JSU Standard Rules for this module:</p>
        <div class="space-y-1 text-xs">
          <div v-if="jsuRules.rules.objektif > 0">
            <span>✓ Objektif: {{ jsuRules.rules.objektif }} questions allowed</span>
          </div>
          <div v-if="jsuRules.rules.subjektif > 0">
            <span>✓ Subjektif: {{ jsuRules.rules.subjektif }} question(s) allowed</span>
          </div>
          <div v-if="jsuRules.rules.esei > 0">
            <span>✓ Esei: {{ jsuRules.rules.esei }} question(s) allowed</span>
          </div>
          <div class="pt-1 border-t border-green-300 mt-1">
            <span>Duration: {{ jsuRules.rules.examDuration }} minutes</span>
          </div>
        </div>
      </div>

      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium mb-1">Topic Code</label>
          <input 
            v-model="form.kod" 
            type="text"
            placeholder="e.g., T1, T2, INTRO"
            class="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Topic Name *</label>
          <input 
            v-model="form.nama" 
            type="text"
            placeholder="e.g., Introduction to Programming"
            class="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Question Type *</label>
          <select 
            v-model="form.jenisSoalan"
            class="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">-- Select Type --</option>
            <option 
              value="OBJEKTIF" 
              :disabled="!isTypeAllowed('OBJEKTIF')"
            >
              Objektif (Multiple Choice)
              <span v-if="jsuRules && getAllowedForType('OBJEKTIF') > 0">
                - {{ getAllowedForType('OBJEKTIF') }} allowed
              </span>
            </option>
            <option 
              value="SUBJEKTIF" 
              :disabled="!isTypeAllowed('SUBJEKTIF')"
            >
              Subjektif (Short Answer)
              <span v-if="jsuRules && getAllowedForType('SUBJEKTIF') > 0">
                - {{ getAllowedForType('SUBJEKTIF') }} allowed
              </span>
            </option>
            <option 
              value="ESEI" 
              :disabled="!isTypeAllowed('ESEI')"
            >
              Esei (Essay)
              <span v-if="jsuRules && getAllowedForType('ESEI') > 0">
                - {{ getAllowedForType('ESEI') }} allowed
              </span>
            </option>
          </select>
          <p v-if="form.jenisSoalan && jsuRules" class="text-xs mt-1 text-gray-500">
            JSU allows {{ getAllowedForType(form.jenisSoalan) }} {{ form.jenisSoalan.toLowerCase() }} question(s)
          </p>
        </div>

        <div>
          <label class="block text-sm font-medium mb-1">Weightage (Pemberat) % *</label>
          <input 
            v-model.number="form.pemberat" 
            type="number" 
            min="0" 
            max="100"
            step="0.01"
            placeholder="e.g., 20.5"
            class="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <p class="text-xs text-gray-500 mt-1">
            Remaining: {{ remainingWeightage.toFixed(2) }}%
          </p>
        </div>

        <div v-if="form.pemberat > 0 && totalQuestions > 0" class="p-3 bg-gray-50 rounded">
          <p class="text-sm text-gray-700">
            <span class="font-medium">Calculated Questions:</span> 
            <span class="text-blue-600 font-bold">{{ calculatedQuestions }}</span>
            <span class="text-xs text-gray-500 ml-1">({{ form.pemberat }}% of {{ totalQuestions }})</span>
          </p>
          <p v-if="form.jenisSoalan && exceedsJsuLimit" class="text-xs text-red-600 mt-1">
            ⚠ Exceeds JSU limit for {{ form.jenisSoalan }}: {{ getAllowedForType(form.jenisSoalan) }} allowed, {{ calculatedQuestions + usedForSelectedType }} total would be allocated
          </p>
        </div>

        <div v-if="error" class="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          {{ error }}
        </div>
      </div>

      <div class="flex justify-end space-x-2 mt-6">
        <button 
          @click="$emit('close')" 
          type="button"
          class="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
        >
          Cancel
        </button>
        <button 
          @click="save" 
          :disabled="!isValid || saving"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ saving ? 'Saving...' : 'Save Topic' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import apiClient from '@/api/client'

interface Props {
  selectedModule: any
  existingTopics: any[]
}

const props = defineProps<Props>()
const emit = defineEmits(['close', 'saved'])

const form = ref({
  kod: '',
  nama: '',
  jenisSoalan: '',
  pemberat: 0
})

const saving = ref(false)
const error = ref('')
const jsuRules = ref<any>(null)
const loadingRules = ref(false)

// Fetch JSU rules when module is available
onMounted(async () => {
  if (props.selectedModule?.id) {
    await fetchJsuRules()
  }
})

watch(() => props.selectedModule?.id, async (newId) => {
  if (newId) {
    await fetchJsuRules()
  }
})

const fetchJsuRules = async () => {
  if (!props.selectedModule?.id) return
  
  loadingRules.value = true
  try {
    const response = await apiClient.get(`/jsu-sets/rules/${props.selectedModule.id}/STANDARD`)
    jsuRules.value = response.data
  } catch (err) {
    console.error('Failed to fetch JSU rules:', err)
  } finally {
    loadingRules.value = false
  }
}

// Get total questions from JSU rules or fallback to kredit
const totalJsuQuestions = computed(() => {
  if (!jsuRules.value) return 0
  return jsuRules.value.rules.objektif + jsuRules.value.rules.subjektif + jsuRules.value.rules.esei
})

const totalQuestions = computed(() => {
  return totalJsuQuestions.value || props.selectedModule?.kredit?.bilanganSoalan || 0
})

// Calculate total weightage used
const usedWeightage = computed(() => {
  return props.existingTopics.reduce((sum, topic) => sum + (topic.pemberat || 0), 0)
})

// Calculate remaining weightage
const remainingWeightage = computed(() => {
  return 100 - usedWeightage.value
})

// Calculate questions from weightage
const calculatedQuestions = computed(() => {
  if (!form.value.pemberat || totalQuestions.value === 0) return 0
  const questions = (form.value.pemberat / 100) * totalQuestions.value
  return Math.round(questions)
})

// Calculate used questions for selected type
const usedForSelectedType = computed(() => {
  if (!form.value.jenisSoalan) return 0
  return props.existingTopics
    .filter(t => t.jenisSoalan === form.value.jenisSoalan)
    .reduce((sum, t) => sum + (t.bilSoalan || 0), 0)
})

// Check if adding this topic would exceed JSU limits
const exceedsJsuLimit = computed(() => {
  if (!form.value.jenisSoalan || !jsuRules.value) return false
  const allowed = getAllowedForType(form.value.jenisSoalan)
  const newTotal = usedForSelectedType.value + calculatedQuestions.value
  return newTotal > allowed
})

// Get allowed questions for selected type
const getAllowedForType = (type: string) => {
  if (!jsuRules.value) return 0
  const typeMap: any = {
    'OBJEKTIF': jsuRules.value.rules.objektif,
    'SUBJEKTIF': jsuRules.value.rules.subjektif,
    'ESEI': jsuRules.value.rules.esei
  }
  return typeMap[type] || 0
}

// Check if question type is allowed by JSU rules
const isTypeAllowed = (type: string) => {
  return getAllowedForType(type) > 0
}

// Validation
const isValid = computed(() => {
  return form.value.nama.trim() !== '' && 
         form.value.jenisSoalan !== '' &&
         form.value.pemberat > 0 && 
         form.value.pemberat <= remainingWeightage.value &&
         !exceedsJsuLimit.value
})

const save = async () => {
  if (!isValid.value) {
    error.value = 'Please fill all required fields correctly'
    return
  }

  if (form.value.pemberat > remainingWeightage.value) {
    error.value = `Cannot exceed remaining weightage (${remainingWeightage.value.toFixed(2)}%)`
    return
  }

  if (exceedsJsuLimit.value) {
    const allowed = getAllowedForType(form.value.jenisSoalan)
    error.value = `Cannot add ${calculatedQuestions.value} ${form.value.jenisSoalan} question(s). Already allocated: ${usedForSelectedType.value}, JSU rules allow only ${allowed} ${form.value.jenisSoalan} question(s).`
    return
  }

  saving.value = true
  error.value = ''

  try {
    const bilSoalan = calculatedQuestions.value

    const payload = {
      kod: form.value.kod || undefined,
      nama: form.value.nama,
      jenisSoalan: form.value.jenisSoalan,
      bilSoalan: bilSoalan,
      pemberat: form.value.pemberat,
      modulId: props.selectedModule.id
    }

    await apiClient.post('/topik', payload)
    emit('saved')
    emit('close')
  } catch (err: any) {
    console.error('Failed to create topic:', err)
    const errorMessage = err?.response?.data?.message || 'Failed to create topic'
    error.value = Array.isArray(errorMessage) ? errorMessage.join(', ') : errorMessage
  } finally {
    saving.value = false
  }
}
</script>
