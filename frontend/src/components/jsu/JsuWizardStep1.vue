<!-- src/components/jsu/JsuWizardStep1.vue -->
<template>
  <div class="p-6">
    <h3 class="text-lg font-semibold mb-4">Step 1: Select Module</h3>
    
    <div class="space-y-6 max-w-2xl">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Module *</label>
        <select
          :value="modelValue.modulId"
          @change="handleModuleChange"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        >
          <option value="">-- Select Module --</option>
          <option v-for="modul in modules" :key="modul.id" :value="modul.id">
            {{ modul.kod }} - {{ modul.nama }} ({{ modul.kredit?.jumlahKredit }} Credits - {{ modul.pensijilan?.jenis }})
          </option>
        </select>
        <p v-if="selectedModule" class="mt-2 text-sm text-gray-600">
          📚 {{ selectedModule.pensijilan?.jenis }} | 
          📊 {{ selectedModule.kredit?.jumlahKredit }} Credits |
          ❓ {{ selectedModule.kredit?.bilanganSoalan }} Questions
        </p>
      </div>

      <!-- Question Type Selection based on Pensijilan and Kredit -->
      <div v-if="selectedModule" class="p-4 bg-blue-50 border border-blue-200 rounded-md">
        <h4 class="font-semibold text-blue-900 mb-3">Question Type Configuration</h4>
        
        <!-- SIJIL: Only Objektif -->
        <div v-if="isSijil">
          <div class="p-3 bg-white rounded border border-blue-300">
            <div class="flex items-center">
              <input type="checkbox" checked disabled class="mr-2" />
              <span class="font-medium">Objektif Questions Only</span>
            </div>
            <p class="text-sm text-gray-600 ml-6 mt-1">
              Sijil programs use only objektif type questions
            </p>
          </div>
        </div>

        <!-- DIPLOMA ≤3 Credits: Choose Objektif OR Subjektif -->
        <div v-else-if="isDiploma && creditAmount <= 3">
          <p class="text-sm text-gray-700 mb-3">Select question type for this {{ creditAmount }}-credit module:</p>
          <div class="space-y-2">
            <label class="flex items-start p-3 bg-white rounded border-2 cursor-pointer" 
              :class="modelValue.questionTypes.includes('objektif') ? 'border-blue-500 bg-blue-50' : 'border-gray-200'">
              <input 
                type="radio" 
                name="questionType"
                value="objektif"
                :checked="modelValue.questionTypes.includes('objektif')"
                @change="setQuestionType('objektif')"
                class="mt-1 mr-3" 
              />
              <div>
                <div class="font-medium">Objektif Questions</div>
                <div class="text-sm text-gray-600">Multiple choice questions</div>
              </div>
            </label>
            <label class="flex items-start p-3 bg-white rounded border-2 cursor-pointer"
              :class="modelValue.questionTypes.includes('subjektif') ? 'border-blue-500 bg-blue-50' : 'border-gray-200'">
              <input 
                type="radio" 
                name="questionType"
                value="subjektif"
                :checked="modelValue.questionTypes.includes('subjektif')"
                @change="setQuestionType('subjektif')"
                class="mt-1 mr-3" 
              />
              <div>
                <div class="font-medium">Subjektif Questions</div>
                <div class="text-sm text-gray-600">Short answer / essay questions</div>
              </div>
            </label>
          </div>
        </div>

        <!-- DIPLOMA 4 Credits: Choose which types (Objektif, Subjektif, Esei) -->
        <div v-else-if="isDiploma && creditAmount >= 4">
          <p class="text-sm text-gray-700 mb-3">Select question types for this 4-credit module:</p>
          <div class="space-y-2">
            <label class="flex items-start p-3 bg-white rounded border-2 cursor-pointer"
              :class="modelValue.questionTypes.includes('objektif') ? 'border-blue-500 bg-blue-50' : 'border-gray-200'">
              <input 
                type="checkbox" 
                value="objektif"
                :checked="modelValue.questionTypes.includes('objektif')"
                @change="toggleQuestionType('objektif')"
                class="mt-1 mr-3" 
              />
              <div>
                <div class="font-medium">Objektif Questions</div>
                <div class="text-sm text-gray-600">40 multiple choice questions</div>
              </div>
            </label>
            <label class="flex items-start p-3 bg-white rounded border-2 cursor-pointer"
              :class="modelValue.questionTypes.includes('subjektif') ? 'border-blue-500 bg-blue-50' : 'border-gray-200'">
              <input 
                type="checkbox" 
                value="subjektif"
                :checked="modelValue.questionTypes.includes('subjektif')"
                @change="toggleQuestionType('subjektif')"
                class="mt-1 mr-3" 
              />
              <div>
                <div class="font-medium">Subjektif Question</div>
                <div class="text-sm text-gray-600">1 short answer question</div>
              </div>
            </label>
            <label class="flex items-start p-3 bg-white rounded border-2 cursor-pointer"
              :class="modelValue.questionTypes.includes('esei') ? 'border-blue-500 bg-blue-50' : 'border-gray-200'">
              <input 
                type="checkbox" 
                value="esei"
                :checked="modelValue.questionTypes.includes('esei')"
                @change="toggleQuestionType('esei')"
                class="mt-1 mr-3" 
              />
              <div>
                <div class="font-medium">Esei Question</div>
                <div class="text-sm text-gray-600">1 essay question</div>
              </div>
            </label>
          </div>
        </div>
      </div>

      <div v-if="loading" class="p-4 bg-blue-50 border border-blue-200 rounded-md text-blue-700">
        ⏳ Loading module topics...
      </div>

      <div v-if="error" class="p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
        ❌ {{ error }}
      </div>

      <div v-if="selectedModule && !loading && !error" class="p-4 bg-green-50 border border-green-200 rounded-md text-green-700">
        ✓ Module selected successfully
      </div>
    </div>

    <div class="mt-6 flex justify-end">
      <button
        @click="$emit('next')"
        :disabled="!canProceed"
        class="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        Next: Set Distribution →
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue: {
    modulId: string
    questionTypes: string[]
  }
  modules: any[]
  loading: boolean
  error: string
}

const props = defineProps<Props>()
const emit = defineEmits(['update:modelValue', 'loadTopics', 'next'])

const selectedModule = computed(() => {
  return props.modules.find(m => m.id === props.modelValue.modulId)
})

// Detect Sijil vs Diploma
const isSijil = computed(() => {
  return selectedModule.value?.pensijilan?.jenis === 'SIJIL'
})

const isDiploma = computed(() => {
  return selectedModule.value?.pensijilan?.jenis === 'DIPLOMA'
})

const creditAmount = computed(() => {
  return parseInt(selectedModule.value?.kredit?.jumlahKredit || '0')
})

// Validation for proceeding to next step
const canProceed = computed(() => {
  if (!props.modelValue.modulId || props.loading) {
    return false
  }

  // For Diploma (all credits) and Sijil must have question types selected
  if (isSijil.value || isDiploma.value) {
    return props.modelValue.questionTypes.length > 0
  }

  return true
})

const update = (field: string, value: any) => {
  emit('update:modelValue', { ...props.modelValue, [field]: value })
}

const handleModuleChange = (event: Event) => {
  const value = (event.target as HTMLSelectElement).value
  console.log('[Step1] Module changed to:', value)
  
  if (value) {
    // Auto-set question types based on Pensijilan and Kredit
    const module = props.modules.find(m => m.id === value)
    const pensijilan = module?.pensijilan?.jenis
    const kredit = parseInt(module?.kredit?.jumlahKredit || '0')
    
    console.log('[Step1] Module selected:', { pensijilan, kredit })
    
    let questionTypes: string[] = []
    if (pensijilan === 'SIJIL') {
      // Sijil: Only objektif (auto-selected)
      questionTypes = ['objektif']
      console.log('[Step1] Auto-selected: objektif only (Sijil)')
    } else if (pensijilan === 'DIPLOMA') {
      // All Diploma: User must choose
      questionTypes = []
      console.log('[Step1] Awaiting user selection (Diploma)', kredit, 'credits')
    }
    
    // Batch update both fields together to prevent overwriting
    emit('update:modelValue', {
      modulId: value,
      questionTypes: questionTypes
    })
    
    // Emit after state is updated
    emit('loadTopics', value)
  } else {
    emit('update:modelValue', {
      modulId: '',
      questionTypes: []
    })
  }
}

const setQuestionType = (type: string) => {
  // For radio selection (Diploma ≤3 credits), only one type at a time
  update('questionTypes', [type])
  console.log('[Step1] User selected:', type)
}

const toggleQuestionType = (type: string) => {
  // For checkbox selection (Diploma 4+ credits), toggle types
  const current = [...props.modelValue.questionTypes]
  const index = current.indexOf(type)
  
  if (index > -1) {
    current.splice(index, 1)
  } else {
    current.push(type)
  }
  
  update('questionTypes', current)
  console.log('[Step1] Question types toggled:', current)
}
</script>
