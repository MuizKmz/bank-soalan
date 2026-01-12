<!-- src/views/jsu/JsuBuilderView.vue -->
<template>
  <div class="jsu-builder">
    <!-- JSU List -->
    <div v-if="!showWizard" class="bg-white rounded-lg shadow">
      <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h2 class="text-xl font-semibold text-gray-800">JSU Sets</h2>
        <button 
          @click="startWizard"
          class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          + Create JSU
        </button>
      </div>

      <div class="overflow-x-auto">
        <table v-if="jsuSets.length > 0" class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Module</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="jsu in jsuSets" :key="jsu.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ jsu.nama }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ jsu.modul?.nama }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm">
                <span :class="jsu.tipe === 'STANDARD' ? 'text-blue-600 font-medium' : 'text-purple-600 font-medium'">
                  {{ jsu.tipe }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm">
                <span :class="{
                  'px-2 py-1 rounded text-xs font-medium': true,
                  'bg-yellow-100 text-yellow-800': jsu.status === 'DRAFT',
                  'bg-green-100 text-green-800': jsu.status === 'APPROVED',
                  'bg-gray-100 text-gray-800': jsu.status === 'ARCHIVED'
                }">
                  {{ jsu.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                <button
                  @click="viewJsu(jsu.id)"
                  class="text-blue-600 hover:text-blue-900 mr-3"
                >
                  View
                </button>
                <button
                  @click="deleteJsu(jsu.id, jsu.nama)"
                  class="text-red-600 hover:text-red-900"
                >
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-else class="p-12 text-center text-gray-500">
          <p class="text-lg mb-2">📋 No JSU sets found</p>
          <p class="text-sm">Create your first JSU to start managing exam specifications!</p>
        </div>
      </div>

      <div v-if="total > 0" class="px-6 py-4 flex items-center justify-between border-t border-gray-200">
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

    <!-- JSU Creation Wizard -->
    <div v-else class="bg-white rounded-lg shadow">
      <!-- Wizard Progress Bar -->
      <div class="px-6 py-4 border-b border-gray-200">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold text-gray-800">Create JSU Set</h2>
          <button @click="cancelWizard" class="text-gray-500 hover:text-gray-700">✕</button>
        </div>
        <div class="flex items-center">
          <div v-for="step in 4" :key="step" class="flex-1 flex items-center">
            <div class="flex flex-col items-center flex-1">
              <div :class="{
                'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium': true,
                'bg-blue-600 text-white': currentStep >= step,
                'bg-gray-200 text-gray-600': currentStep < step
              }">
                {{ step }}
              </div>
              <div class="text-xs mt-1 text-gray-600">
                {{ ['Module', 'Distribution', 'Configure', 'Preview'][step - 1] }}
              </div>
            </div>
            <div v-if="step < 4" :class="{
              'flex-1 h-1 mx-2': true,
              'bg-blue-600': currentStep > step,
              'bg-gray-200': currentStep <= step
            }"></div>
          </div>
        </div>
      </div>

      <!-- Wizard Steps -->
      <JsuWizardStep1
        v-if="currentStep === 1"
        v-model="wizardStep1Data"
        :modules="modules"
        :loading="loadingTopics"
        :error="errorMessage"
        @loadTopics="(modulId) => loadModuleTopics(modulId)"
        @next="goToStep2"
      />

      <JsuWizardStep2
        v-if="currentStep === 2"
        :topics="wizard.topics"
        :targetTotal="targetQuestions"
        :multiplier="wizard.multiplier"
        :modulId="wizard.modulId"
        :selected-module="selectedModule"
        @update:topics="wizard.topics = $event"
        @topicAdded="loadModuleTopics"
        @back="currentStep = 1"
        @next="goToStep3"
      />

      <JsuWizardStep3
        v-if="currentStep === 3"
        :topics="wizard.topics"
        @update:topics="wizard.topics = $event"
        @back="currentStep = 2"
        @next="currentStep = 4"
      />

      <JsuWizardStep4
        v-if="currentStep === 4"
        :topics="wizard.topics"
        :jsuName="generatedJsuName"
        :jsuType="wizard.tipe"
        :moduleName="selectedModuleName"
        :submitting="submitting"
        :error="errorMessage"
        @back="currentStep = 3"
        @submit="submitJsu"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import apiClient from '@/api/client'
import JsuWizardStep1 from '@/components/jsu/JsuWizardStep1.vue'
import JsuWizardStep2 from '@/components/jsu/JsuWizardStep2.vue'
import JsuWizardStep3 from '@/components/jsu/JsuWizardStep3.vue'
import JsuWizardStep4 from '@/components/jsu/JsuWizardStep4.vue'

const router = useRouter()

// JSU List State
const jsuSets = ref<any[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

// Wizard State
const showWizard = ref(false)
const currentStep = ref(1)
const modules = ref<any[]>([])
const loadingTopics = ref(false)
const submitting = ref(false)
const errorMessage = ref('')

// Wizard Data
const wizard = reactive({
  modulId: '',
  tipe: 'STANDARD',
  questionTypes: [] as string[],
  multiplier: 1,
  topics: [] as any[]
})

// Step 1 Data (for v-model binding)
const wizardStep1Data = computed({
  get: () => ({
    modulId: wizard.modulId,
    questionTypes: wizard.questionTypes
  }),
  set: (value: any) => {
    console.log('[JsuBuilder] wizardStep1Data setter called with:', value)
    if (value.modulId !== undefined) {
      wizard.modulId = value.modulId
    }
    if (value.questionTypes !== undefined) {
      wizard.questionTypes = value.questionTypes || []
    }
  }
})

// Computed Properties
const selectedModule = computed(() => {
  return modules.value.find((m: any) => m.id === wizard.modulId)
})

const selectedModuleName = computed(() => {
  return selectedModule.value ? `${selectedModule.value.kod} - ${selectedModule.value.nama}` : ''
})

const generatedJsuName = computed(() => {
  if (!selectedModule.value) return ''
  const date = new Date().toISOString().split('T')[0]
  return `JSU ${wizard.tipe} - ${selectedModule.value.kod} - ${date}`
})

const targetQuestions = computed(() => {
  if (!selectedModule.value?.kredit?.bilanganSoalan) return 0
  return selectedModule.value.kredit.bilanganSoalan * wizard.multiplier
})

// Methods
const fetchJsuSets = async () => {
  try {
    const skip = (currentPage.value - 1) * pageSize.value
    const response = await apiClient.get(`/jsu-sets?skip=${skip}&take=${pageSize.value}`)
    jsuSets.value = response.data.data || []
    total.value = response.data.total || 0
  } catch (error) {
    console.error('Error fetching JSU sets:', error)
  }
}

const fetchModules = async () => {
  try {
    const response = await apiClient.get('/moduls')
    modules.value = response.data.data || []
    console.log('Loaded modules:', modules.value.length)
  } catch (error) {
    console.error('Error fetching modules:', error)
  }
}

const loadModuleTopics = async (modulId: string) => {
  console.log('[JsuBuilder] Loading topics for module:', modulId)
  console.log('[JsuBuilder] Current wizard.modulId:', wizard.modulId)
  
  if (!modulId) {
    console.log('No modulId provided')
    return
  }
  
  loadingTopics.value = true
  errorMessage.value = ''
  
  try {
    console.log('Fetching topics from API...')
    const response = await apiClient.get(`/topik/modul/${modulId}`)
    console.log('API Response:', response.data)
    
    // Handle both array response and object with topics array
    const topics = Array.isArray(response.data) 
      ? response.data 
      : (response.data.topics || response.data.data || [])
    
    console.log('Received topics:', topics.length)
    console.log('[JsuBuilder] wizard.modulId after fetch:', wizard.modulId)
    
    wizard.topics = topics.map((topic: any) => ({
      id: topic.id,
      nama: topic.nama,
      jenisSoalan: topic.jenisSoalan,
      bilSoalan: topic.bilSoalan || 0,
      pemberat: topic.pemberat || 0,
      kesukaran: { rendah: 0, sederhana: 0, tinggi: 0 },
      keterampilan: { faktaTeori: 0, prosedur: 0, sikap: 0 },
      kesukaranTotal: 0,
      keterampilanTotal: 0,
      configured: false
    }))
    
    wizard.multiplier = 1
    
    console.log(`Loaded ${topics.length} topics for module ${modulId}`)
    
    if (topics.length === 0) {
      errorMessage.value = 'This module has no topics. Please add topics first.'
    } else {
      errorMessage.value = '' // Clear any previous errors
    }
  } catch (error: any) {
    console.error('Error loading topics:', error)
    console.error('Error response:', error.response?.data)
    errorMessage.value = error.response?.data?.message || 'Failed to load module topics. Please try again.'
  } finally {
    loadingTopics.value = false
  }
}

const startWizard = () => {
  showWizard.value = true
  currentStep.value = 1
  wizard.modulId = ''
  wizard.tipe = 'STANDARD'
  wizard.questionTypes = []
  wizard.multiplier = 1
  wizard.topics = []
  errorMessage.value = ''
}

const cancelWizard = () => {
  if (confirm('Are you sure you want to cancel? All progress will be lost.')) {
    showWizard.value = false
    currentStep.value = 1
  }
}

const goToStep2 = () => {
  console.log('goToStep2 called')
  console.log('wizard.modulId:', wizard.modulId)
  console.log('wizard.topics.length:', wizard.topics.length)
  
  if (!wizard.modulId) {
    errorMessage.value = 'Please select a module'
    return
  }
  
  errorMessage.value = ''
  currentStep.value = 2
}

const goToStep3 = () => {
  const total = wizard.topics.reduce((sum: number, t: any) => sum + t.bilSoalan, 0)
  const totalPemberat = wizard.topics.reduce((sum: number, t: any) => sum + t.pemberat, 0)
  
  if (total !== targetQuestions.value || Math.abs(totalPemberat - 100) > 0.1) {
    errorMessage.value = 'Please ensure distribution totals are correct'
    return
  }
  currentStep.value = 3
}

const submitJsu = async (status: string) => {
  submitting.value = true
  errorMessage.value = ''
  
  try {
    const payload = {
      nama: generatedJsuName.value,
      modulId: wizard.modulId,
      tipe: wizard.tipe,
      metadata: {
        status: status, // Move status to metadata for reference
        questionTypes: wizard.questionTypes,
        topics: wizard.topics
          .filter((t: any) => t.bilSoalan > 0)
          .map((t: any) => ({
            topikId: t.id,
            topikName: t.nama,
            bilSoalan: t.bilSoalan,
            pemberat: t.pemberat,
            kesukaran: t.kesukaran,
            keterampilan: t.keterampilan
          })),
        totalQuestions: targetQuestions.value,
        multiplier: wizard.multiplier
      }
    }
    
    await apiClient.post('/jsu-sets', payload)
    alert(`JSU "${generatedJsuName.value}" created successfully!`)
    showWizard.value = false
    currentStep.value = 1
    await fetchJsuSets()
  } catch (error: any) {
    console.error('Error creating JSU:', error)
    errorMessage.value = error.response?.data?.message || 'Failed to create JSU. Please try again.'
  } finally {
    submitting.value = false
  }
}

const viewJsu = (id: string) => {
  router.push(`/dashboard/jsu-sets/${id}`)
}

const deleteJsu = async (id: string, nama: string) => {
  if (!confirm(`Are you sure you want to delete "${nama}"? This action cannot be undone.`)) {
    return
  }
  
  try {
    await apiClient.delete(`/jsu-sets/${id}`)
    alert('JSU deleted successfully!')
    await fetchJsuSets()
  } catch (error: any) {
    console.error('Error deleting JSU:', error)
    alert(error.response?.data?.message || 'Failed to delete JSU')
  }
}

onMounted(() => {
  fetchJsuSets()
  fetchModules()
})
</script>

<style scoped>
.jsu-builder {
  max-width: 1400px;
  margin: 0 auto;
}
</style>
