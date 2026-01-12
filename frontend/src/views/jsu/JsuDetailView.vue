<!-- src/views/jsu/JsuDetailView.vue -->
<template>
  <div class="jsu-detail max-w-7xl mx-auto">
    <div v-if="loading" class="p-12 text-center">
      <p class="text-gray-500">⏳ Loading JSU details...</p>
    </div>

    <div v-else-if="error" class="p-12 text-center">
      <p class="text-red-600">❌ {{ error }}</p>
      <button @click="$router.back()" class="mt-4 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">
        Go Back
      </button>
    </div>

    <div v-else-if="jsu" class="space-y-6">
      <!-- Header -->
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex justify-between items-start mb-4">
          <div>
            <h1 class="text-2xl font-bold text-gray-800">{{ jsu.nama }}</h1>
            <p class="text-sm text-gray-500 mt-1">Created {{ formatDate(jsu.createdAt) }}</p>
          </div>
          <div class="flex gap-2">
            <span :class="{
              'px-3 py-1 rounded-full text-sm font-medium': true,
              'bg-blue-100 text-blue-800': jsu.tipe === 'STANDARD',
              'bg-purple-100 text-purple-800': jsu.tipe === 'INDIVIDU'
            }">
              {{ jsu.tipe }}
            </span>
            <span :class="{
              'px-3 py-1 rounded-full text-sm font-medium': true,
              'bg-yellow-100 text-yellow-800': jsu.status === 'DRAFT',
              'bg-green-100 text-green-800': jsu.status === 'APPROVED',
              'bg-gray-100 text-gray-800': jsu.status === 'ARCHIVED'
            }">
              {{ jsu.status }}
            </span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4 mt-6">
          <div>
            <p class="text-sm text-gray-500">Module</p>
            <p class="font-medium">{{ jsu.modul?.kod }} - {{ jsu.modul?.nama }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-500">Kursus</p>
            <p class="font-medium">{{ jsu.kursus?.nama }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-500">Pensijilan</p>
            <p class="font-medium">{{ jsu.modul?.pensijilan?.jenis }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-500">Kredit</p>
            <p class="font-medium">{{ jsu.modul?.kredit?.jumlahKredit }} Credits</p>
          </div>
        </div>
      </div>

      <!-- JSU Summary -->
      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-semibold mb-4">JSU Specification Summary</h2>
        <div class="grid grid-cols-4 gap-4">
          <div class="bg-blue-50 p-4 rounded-lg">
            <p class="text-sm text-gray-600">Total Questions</p>
            <p class="text-2xl font-bold text-blue-600">{{ totalQuestions }}</p>
          </div>
          <div class="bg-green-50 p-4 rounded-lg">
            <p class="text-sm text-gray-600">Objektif</p>
            <p class="text-2xl font-bold text-green-600">{{ questionDistribution.objektif }}</p>
          </div>
          <div class="bg-yellow-50 p-4 rounded-lg">
            <p class="text-sm text-gray-600">Subjektif</p>
            <p class="text-2xl font-bold text-yellow-600">{{ questionDistribution.subjektif }}</p>
          </div>
          <div class="bg-purple-50 p-4 rounded-lg">
            <p class="text-sm text-gray-600">Esei</p>
            <p class="text-2xl font-bold text-purple-600">{{ questionDistribution.esei }}</p>
          </div>
        </div>

        <div class="mt-4 p-4 bg-gray-50 rounded-lg">
          <div class="flex justify-between items-center">
            <div>
              <p class="text-sm text-gray-600">Exam Duration</p>
              <p class="font-semibold">{{ examDuration }} minutes</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Tempoh Penilaian (Marking Time)</p>
              <p class="font-semibold text-blue-600">60 minutes</p>
            </div>
            <div v-if="jsu.tipe === 'INDIVIDU'">
              <p class="text-sm text-gray-600">Multiplier</p>
              <p class="font-semibold text-purple-600">2x Standard</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Topics Distribution Table -->
      <div class="bg-white rounded-lg shadow overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-semibold">Topic Distribution</h2>
        </div>
        
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Topic</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Type</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Questions</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Weightage</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Rendah</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Sederhana</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Tinggi</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Fakta/Teori</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Prosedur</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Sikap</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="(topic, index) in topics" :key="index" class="hover:bg-gray-50">
                <td class="px-4 py-3 text-sm font-medium text-gray-900">{{ topic.topikName }}</td>
                <td class="px-4 py-3 text-center">
                  <span :class="{
                    'px-2 py-1 rounded text-xs font-medium': true,
                    'bg-blue-100 text-blue-800': topic.jenisSoalan === 'OBJEKTIF',
                    'bg-green-100 text-green-800': topic.jenisSoalan === 'SUBJEKTIF',
                    'bg-purple-100 text-purple-800': topic.jenisSoalan === 'ESEI'
                  }">
                    {{ topic.jenisSoalan || 'OBJEKTIF' }}
                  </span>
                </td>
                <td class="px-4 py-3 text-center text-sm font-semibold">{{ topic.bilSoalan }}</td>
                <td class="px-4 py-3 text-center text-sm">{{ topic.pemberat }}%</td>
                <td class="px-4 py-3 text-center text-sm">{{ topic.kesukaran?.rendah || 0 }}</td>
                <td class="px-4 py-3 text-center text-sm">{{ topic.kesukaran?.sederhana || 0 }}</td>
                <td class="px-4 py-3 text-center text-sm">{{ topic.kesukaran?.tinggi || 0 }}</td>
                <td class="px-4 py-3 text-center text-sm">{{ topic.keterampilan?.faktaTeori || 0 }}</td>
                <td class="px-4 py-3 text-center text-sm">{{ topic.keterampilan?.prosedur || 0 }}</td>
                <td class="px-4 py-3 text-center text-sm">{{ topic.keterampilan?.sikap || 0 }}</td>
              </tr>
              <tr class="bg-gray-100 font-semibold">
                <td class="px-4 py-3 text-sm">TOTAL</td>
                <td class="px-4 py-3"></td>
                <td class="px-4 py-3 text-center text-sm">{{ totalQuestions }}</td>
                <td class="px-4 py-3 text-center text-sm">{{ totalWeightage }}%</td>
                <td class="px-4 py-3 text-center text-sm">{{ totals.kesukaran.rendah }}</td>
                <td class="px-4 py-3 text-center text-sm">{{ totals.kesukaran.sederhana }}</td>
                <td class="px-4 py-3 text-center text-sm">{{ totals.kesukaran.tinggi }}</td>
                <td class="px-4 py-3 text-center text-sm">{{ totals.keterampilan.faktaTeori }}</td>
                <td class="px-4 py-3 text-center text-sm">{{ totals.keterampilan.prosedur }}</td>
                <td class="px-4 py-3 text-center text-sm">{{ totals.keterampilan.sikap }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex justify-between items-center">
        <button
          @click="$router.back()"
          class="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition"
        >
          ← Back to List
        </button>
        
        <div class="flex gap-2">
          <button
            v-if="jsu.status === 'DRAFT'"
            @click="approveJsu"
            :disabled="approving"
            class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition disabled:opacity-50"
          >
            {{ approving ? 'Approving...' : '✓ Approve JSU' }}
          </button>
          <button
            class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            📄 Export to Word
          </button>
          <button
            class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
          >
            📑 Export to PDF
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import apiClient from '@/api/client'

const route = useRoute()
const router = useRouter()

const jsu = ref<any>(null)
const loading = ref(true)
const error = ref('')
const approving = ref(false)

const topics = computed(() => {
  if (!jsu.value?.metadata) return []
  try {
    const metadata = typeof jsu.value.metadata === 'string' 
      ? JSON.parse(jsu.value.metadata) 
      : jsu.value.metadata
    return metadata.topics || []
  } catch (e) {
    console.error('Error parsing metadata:', e)
    return []
  }
})

const totalQuestions = computed(() => {
  return topics.value.reduce((sum: number, t: any) => sum + (t.bilSoalan || 0), 0)
})

const totalWeightage = computed(() => {
  return topics.value.reduce((sum: number, t: any) => sum + (t.pemberat || 0), 0)
})

const questionDistribution = computed(() => {
  const dist = { objektif: 0, subjektif: 0, esei: 0 }
  topics.value.forEach((topic: any) => {
    const type = topic.jenisSoalan?.toLowerCase() || 'objektif'
    if (type === 'objektif') dist.objektif += topic.bilSoalan || 0
    else if (type === 'subjektif') dist.subjektif += topic.bilSoalan || 0
    else if (type === 'esei') dist.esei += topic.bilSoalan || 0
  })
  return dist
})

const examDuration = computed(() => {
  return jsu.value?.modul?.kredit?.waktuUjian || 0
})

const totals = computed(() => {
  const kesukaran = { rendah: 0, sederhana: 0, tinggi: 0 }
  const keterampilan = { faktaTeori: 0, prosedur: 0, sikap: 0 }
  
  topics.value.forEach((topic: any) => {
    if (topic.kesukaran) {
      kesukaran.rendah += topic.kesukaran.rendah || 0
      kesukaran.sederhana += topic.kesukaran.sederhana || 0
      kesukaran.tinggi += topic.kesukaran.tinggi || 0
    }
    if (topic.keterampilan) {
      keterampilan.faktaTeori += topic.keterampilan.faktaTeori || 0
      keterampilan.prosedur += topic.keterampilan.prosedur || 0
      keterampilan.sikap += topic.keterampilan.sikap || 0
    }
  })
  
  return { kesukaran, keterampilan }
})

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-MY', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const fetchJsu = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const response = await apiClient.get(`/jsu-sets/${route.params.id}`)
    jsu.value = response.data
  } catch (err: any) {
    console.error('Error fetching JSU:', err)
    error.value = err.response?.data?.message || 'Failed to load JSU details'
  } finally {
    loading.value = false
  }
}

const approveJsu = async () => {
  if (!confirm('Are you sure you want to approve this JSU? This action cannot be undone.')) {
    return
  }
  
  approving.value = true
  
  try {
    await apiClient.post(`/jsu-sets/${jsu.value.id}/approve`)
    alert('JSU approved successfully!')
    await fetchJsu() // Refresh to show new status
  } catch (err: any) {
    console.error('Error approving JSU:', err)
    alert(err.response?.data?.message || 'Failed to approve JSU')
  } finally {
    approving.value = false
  }
}

onMounted(() => {
  fetchJsu()
})
</script>

<style scoped>
.jsu-detail {
  padding: 1.5rem;
}
</style>
