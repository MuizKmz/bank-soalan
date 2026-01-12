<!-- src/views/modul/ModulFormView.vue -->
<template>
  <div class="modul-form">
    <div class="bg-white rounded-lg shadow">
      <div class="px-6 py-4 border-b border-gray-200">
        <h2 class="text-xl font-semibold text-gray-800">Add New Module</h2>
      </div>

      <form @submit.prevent="handleSubmit" class="p-6 space-y-6">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Code</label>
          <input
            v-model="formData.kod"
            type="text"
            placeholder="Module code"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Name</label>
          <input
            v-model="formData.nama"
            type="text"
            placeholder="Module name"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Learning Outcome</label>
          <textarea
            v-model="formData.learningOutcome"
            rows="4"
            placeholder="Learning outcomes"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          ></textarea>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Kursus</label>
          <select
            v-model="formData.kursusId"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">Select kursus</option>
            <option v-for="kursus in kursusList" :key="kursus.id" :value="kursus.id">
              {{ kursus.kod }} - {{ kursus.nama }}
            </option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Pensijilan *</label>
          <select
            v-model="formData.pensijilianId"
            @change="handlePensijilanChange"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">Select pensijilan</option>
            <option v-for="pensijilan in pensijilanList" :key="pensijilan.id" :value="pensijilan.id">
              {{ pensijilan.jenis }}
            </option>
          </select>
          <p v-if="selectedPensijilan" class="mt-1 text-xs text-gray-500">
            {{ selectedPensijilan.jenis }} - {{ selectedPensijilan.deskripsi }}
          </p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Credit *</label>
          <select
            v-model="formData.kreditId"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            :disabled="!formData.pensijilianId"
            required
          >
            <option value="">{{ formData.pensijilianId ? 'Select credit' : 'Select pensijilan first' }}</option>
            <option v-for="kredit in availableKredits" :key="kredit.id" :value="kredit.id">
              {{ kredit.jumlahKredit }} Credits - {{ getJsuRulesSummary(kredit) }}
            </option>
          </select>
          <p v-if="selectedKredit && selectedPensijilan" class="mt-1 text-xs text-blue-600">
            JSU Rules: {{ getDetailedJsuRules(selectedPensijilan.jenis, selectedKredit.jumlahKredit) }}
          </p>
        </div>

        <div class="flex gap-3">
          <button
            type="submit"
            class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            :disabled="loading"
          >
            {{ loading ? 'Creating...' : 'Create Module' }}
          </button>
          <button
            type="button"
            @click="$router.back()"
            class="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import apiClient from '@/api/client'

const router = useRouter()
const loading = ref(false)

const formData = reactive({
  kod: '',
  nama: '',
  learningOutcome: '',
  kursusId: '',
  pensijilianId: '',
  kreditId: ''
})

const kursusList = ref([])
const pensijilanList = ref([])
const kreditList = ref([])

// Get selected pensijilan object
const selectedPensijilan = computed(() => {
  if (!formData.pensijilianId) return null
  return pensijilanList.value.find((p: any) => p.id === formData.pensijilianId)
})

// Get selected kredit object
const selectedKredit = computed(() => {
  if (!formData.kreditId) return null
  return kreditList.value.find((k: any) => k.id === formData.kreditId)
})

// Filter kredits based on pensijilan selection
const availableKredits = computed(() => {
  if (!formData.pensijilianId) return []
  
  const pensijilan = selectedPensijilan.value
  if (!pensijilan) return kreditList.value
  
  // All kredits are available for both SIJIL and DIPLOMA
  // The difference is in the JSU rules (what types of questions are allowed)
  return kreditList.value
})

// Get JSU rules summary for dropdown
const getJsuRulesSummary = (kredit: any) => {
  if (!selectedPensijilan.value) return `${kredit.jumlahKredit} credits`
  
  const jenis = selectedPensijilan.value.jenis
  const jumlah = kredit.jumlahKredit
  
  // Calculate correct total based on JSU rules
  let totalQuestions = 0
  let duration = 0
  
  if (jenis === 'SIJIL') {
    if (jumlah <= 3) {
      totalQuestions = 20  // 20 Objektif
      duration = 30
    } else if (jumlah === 4) {
      totalQuestions = 30  // 30 Objektif
      duration = 45
    }
  } else if (jenis === 'DIPLOMA') {
    if (jumlah <= 3) {
      totalQuestions = 41  // 40 Objektif + 1 Subjektif
      duration = 90
    } else if (jumlah === 4) {
      totalQuestions = 42  // 40 Objektif + 1 Subjektif + 1 Esei
      duration = 120
    }
  }
  
  return `${totalQuestions} questions, ${duration} min`
}

// Get detailed JSU rules
const getDetailedJsuRules = (jenis: string, jumlahKredit: number) => {
  if (jenis === 'SIJIL') {
    if (jumlahKredit <= 3) {
      return '20 Objektif | 30 min'
    } else if (jumlahKredit === 4) {
      return '30 Objektif | 45 min'
    }
  } else if (jenis === 'DIPLOMA') {
    if (jumlahKredit <= 3) {
      return '40 Objektif + 1 Subjektif | 90 min'
    } else if (jumlahKredit === 4) {
      return '40 Objektif + 1 Subjektif + 1 Esei | 120 min'
    }
  }
  return 'Unknown rules'
}

// Handle pensijilan change
const handlePensijilanChange = () => {
  // Reset kredit selection when pensijilan changes
  formData.kreditId = ''
}

const fetchMasterData = async () => {
  try {
    // Fetch all required master data
    const [kursusRes, pensijilanRes, kreditRes] = await Promise.all([
      apiClient.get('/kursus?skip=0&take=100'),
      apiClient.get('/pensijilan?skip=0&take=100'),
      apiClient.get('/kredit?skip=0&take=100')
    ])
    
    kursusList.value = kursusRes.data.data || kursusRes.data
    pensijilanList.value = pensijilanRes.data.data || pensijilanRes.data
    kreditList.value = kreditRes.data.data || kreditRes.data

    console.log('Loaded Kursus:', kursusList.value.length)
    console.log('Loaded Pensijilan:', pensijilanList.value.length)
    console.log('Loaded Kredit:', kreditList.value.length)
  } catch (error: any) {
    const errorMessage = error?.response?.data?.message || 'Failed to load master data'
    alert(Array.isArray(errorMessage) ? errorMessage.join(', ') : errorMessage)
    console.error('Error loading master data:', error)
  }
}

const handleSubmit = async () => {
  // Validate that all required fields are selected
  if (!formData.kursusId || !formData.pensijilianId || !formData.kreditId) {
    alert('Please select Kursus, Pensijilan, and Credit before submitting')
    return
  }

  loading.value = true

  try {
    await apiClient.post('/moduls', {
      kod: formData.kod,
      nama: formData.nama,
      learningOutcome: formData.learningOutcome,
      kursusId: formData.kursusId,
      pensijilianId: formData.pensijilianId,
      kreditId: formData.kreditId
    })
    alert('Module created successfully')
    router.push('/dashboard/moduls')
  } catch (error: any) {
    const errorMessage = error?.response?.data?.message || 'Failed to create module'
    alert(Array.isArray(errorMessage) ? errorMessage.join(', ') : errorMessage)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchMasterData()
})
</script>

<style scoped>
.modul-form {
  width: 100%;
  max-width: 600px;
}
</style>
