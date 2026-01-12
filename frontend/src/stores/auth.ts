// src/stores/auth.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '@/api/client'

interface User {
  id: string
  email: string
  nama: string
  role: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(
    localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!) : null
  )
  const token = ref<string | null>(localStorage.getItem('token'))
  const isAuthenticated = computed(() => !!token.value)

  async function login(email: string, password: string) {
    try {
      console.log('🔐 Attempting login with email:', email)
      console.log('📡 API Base URL:', (import.meta as any).env?.VITE_API_BASE_URL)
      const response = await api.post('/auth/login', { email, password })
      console.log('✅ Login successful:', response.data)
      token.value = response.data.access_token
      user.value = response.data.user
      localStorage.setItem('token', response.data.access_token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
      return response.data
    } catch (error: any) {
      console.error('❌ Login failed:', error)
      console.error('Error response:', error?.response?.data)
      console.error('Error status:', error?.response?.status)
      console.error('Error message:', error?.message)
      throw error
    }
  }

  async function register(email: string, password: string, nama: string, role: string) {
    try {
      const response = await api.post('/auth/register', { email, password, nama, role })
      token.value = response.data.access_token
      user.value = response.data.user
      localStorage.setItem('token', response.data.access_token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
      return response.data
    } catch (error) {
      throw error
    }
  }

  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return {
    user,
    token,
    isAuthenticated,
    login,
    register,
    logout
  }
})
