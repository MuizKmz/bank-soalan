<!-- src/views/auth/RegisterView.vue -->
<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-white rounded-lg shadow-xl p-8">
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Create Account</h1>
        <p class="text-gray-600 mt-2">Join Bank Soalan System</p>
      </div>

      <form @submit.prevent="handleRegister" class="space-y-6">
        <!-- Full Name -->
        <div>
          <label for="nama" class="block text-sm font-medium text-gray-700 mb-2">
            Full Name
          </label>
          <input
            id="nama"
            v-model="formData.nama"
            type="text"
            required
            class="input-field"
            placeholder="Enter your full name"
          />
        </div>

        <!-- Email -->
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>
          <input
            id="email"
            v-model="formData.email"
            type="email"
            required
            class="input-field"
            placeholder="Enter your email"
          />
        </div>

        <!-- Role -->
        <div>
          <label for="role" class="block text-sm font-medium text-gray-700 mb-2">
            User Role
          </label>
          <select
            id="role"
            v-model="formData.role"
            required
            class="input-field"
          >
            <option value="">Select a role</option>
            <option value="PEMBANGUN_JSU">JSU Developer</option>
            <option value="PEMBANGUN_ITEM_SOALAN">Item Creator</option>
            <option value="PENGAJAR_VALIDATOR">Validator</option>
            <option value="PEMBANGUN_SET_SOALAN">Set Generator</option>
          </select>
        </div>

        <!-- Password -->
        <div>
          <label for="password" class="block text-sm font-medium text-gray-700 mb-2">
            Password
          </label>
          <input
            id="password"
            v-model="formData.password"
            type="password"
            required
            class="input-field"
            placeholder="Enter your password"
          />
        </div>

        <!-- Confirm Password -->
        <div>
          <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-2">
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            v-model="formData.confirmPassword"
            type="password"
            required
            class="input-field"
            placeholder="Confirm your password"
          />
          <p v-if="errors.passwordMatch" class="mt-1 text-sm text-red-600">{{ errors.passwordMatch }}</p>
        </div>

        <!-- General Error -->
        <div v-if="errors.general" class="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p class="text-sm text-red-600">{{ errors.general }}</p>
        </div>

        <!-- Submit Button -->
        <button
          type="submit"
          :disabled="loading"
          class="btn-primary w-full"
        >
          {{ loading ? 'Creating account...' : 'Sign Up' }}
        </button>
      </form>

      <!-- Login Link -->
      <div class="mt-6 text-center">
        <p class="text-gray-600 text-sm">
          Already have an account?
          <router-link to="/login" class="text-blue-600 hover:text-blue-700 font-medium">
            Sign in here
          </router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const loading = ref(false)

const formData = reactive({
  nama: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: ''
})

const errors = reactive({
  passwordMatch: '',
  general: ''
})

const handleRegister = async () => {
  errors.passwordMatch = ''
  errors.general = ''

  if (formData.password !== formData.confirmPassword) {
    errors.passwordMatch = 'Passwords do not match'
    return
  }

  loading.value = true

  try {
    await authStore.register({
      nama: formData.nama,
      email: formData.email,
      password: formData.password,
      role: formData.role
    })
    await router.push('/dashboard')
  } catch (error: any) {
    errors.general = error?.response?.data?.message || 'Registration failed'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
input, select {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
}

button {
  padding: 0.5rem 1rem;
  background-color: #2563eb;
  color: white;
  border-radius: 0.5rem;
}

button:hover {
  background-color: #1d4ed8;
}

button:disabled {
  opacity: 0.5;
}
</style>
