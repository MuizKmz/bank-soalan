<!-- src/layouts/MainLayout.vue -->
<template>
  <div class="flex h-screen bg-gray-50 dark:bg-gray-900">
    <!-- Sidebar -->
    <div class="w-64 bg-gradient-to-b from-blue-600 to-blue-700 shadow-xl text-white overflow-y-auto">
      <!-- Logo Section -->
      <div class="p-6 border-b border-blue-500">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
            <span class="text-2xl">📚</span>
          </div>
          <div>
            <h1 class="text-lg font-bold">Bank Soalan</h1>
            <p class="text-xs text-blue-200">JSU Management</p>
          </div>
        </div>
      </div>

      <nav class="mt-4 px-3 pb-6">
        <!-- Dashboard -->
        <router-link to="/dashboard" :class="['flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all mb-2', $route.path === '/dashboard' || $route.path === '/dashboard/home' ? 'bg-white text-blue-600 shadow-lg' : 'text-blue-100 hover:bg-blue-500/50']">
          <span class="text-lg">📊</span>
          <span>Dashboard</span>
        </router-link>

        <!-- Dynamic Menu Sections -->
        <div v-for="section in visibleMenuSections" :key="section.id" class="mb-3">
          <button @click="toggleSection(section.id)" class="w-full flex items-center justify-between px-4 py-2 text-xs font-semibold text-blue-200 hover:text-white uppercase tracking-wide">
            <span>{{ section.icon }} {{ section.name }}</span>
            <span class="transform transition-transform" :class="{ 'rotate-180': expandedSections[section.id] }">▼</span>
          </button>
          <transition name="slide">
            <div v-show="expandedSections[section.id]" class="mt-1 space-y-1">
              <router-link
                v-for="item in section.visibleItems"
                :key="item.id"
                :to="item.path"
                :class="navLinkClass(item.id)"
              >
                <span class="text-base">{{ item.icon }}</span>
                <span>{{ item.name }}</span>
              </router-link>
            </div>
          </transition>
        </div>
      </nav>
    </div>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col">
      <header class="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm transition-colors">
        <div class="flex items-center justify-between h-16 px-8">
          <div><h2 class="text-xl font-semibold text-gray-900 dark:text-white">{{ pageTitle }}</h2></div>
          <div class="flex items-center space-x-4">
            <!-- Dark Mode Toggle -->
            <button @click="toggleDarkMode" class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" title="Toggle Dark Mode">
              <span class="text-xl">{{ themeStore.isDark ? '☀️' : '🌙' }}</span>
            </button>
            <div class="relative">
              <button @click="showUserMenu = !showUserMenu" class="flex items-center space-x-3 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold">{{ userInitial }}</div>
                <span class="text-sm font-medium dark:text-white">{{ userName }}</span>
              </button>
              <div v-if="showUserMenu" class="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg z-10 border border-gray-200 dark:border-gray-700">
                <button @click="handleLogout" class="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">Sign Out</button>
              </div>
            </div>
          </div>
        </div>
      </header>
      <main class="flex-1 overflow-auto p-8 bg-gray-50 dark:bg-gray-900"><router-view /></main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'

interface MenuItem {
  id: string
  name: string
  icon: string
  path: string
  visible: boolean
  requiredRole?: string
}

interface MenuSection {
  id: string
  name: string
  icon: string
  visible: boolean
  items: MenuItem[]
}

const router = useRouter()
const authStore = useAuthStore()
const themeStore = useThemeStore()
const showUserMenu = ref(false)

// Default menu structure
const defaultMenuSections: MenuSection[] = [
  {
    id: 'masterData',
    name: 'Master Data',
    icon: '📋',
    visible: true,
    items: [
      { id: 'moduls', name: 'Modules', icon: '📚', path: '/dashboard/moduls', visible: true, requiredRole: 'ADMIN' },
      { id: 'noss', name: 'NOSS', icon: '📋', path: '/dashboard/noss', visible: true, requiredRole: 'ADMIN' },
      { id: 'kursus', name: 'Courses', icon: '🎓', path: '/dashboard/kursus', visible: true, requiredRole: 'ADMIN' },
      { id: 'topics', name: 'Topics', icon: '📌', path: '/dashboard/topics', visible: true, requiredRole: 'ADMIN' },
    ],
  },
  {
    id: 'system',
    name: 'System',
    icon: '⚙️',
    visible: true,
    items: [
      { id: 'users', name: 'Users', icon: '👥', path: '/dashboard/users', visible: true, requiredRole: 'ADMIN' },
      { id: 'roles', name: 'Roles', icon: '🔐', path: '/dashboard/roles', visible: true, requiredRole: 'SUPER_ADMIN' },
      { id: 'menu-settings', name: 'Menu Settings', icon: '⚙️', path: '/dashboard/menu-settings', visible: true, requiredRole: 'SUPER_ADMIN' },
    ],
  },
  {
    id: 'jsu',
    name: 'JSU Builder',
    icon: '📋',
    visible: true,
    items: [
      { id: 'jsu-builder', name: 'JSU Sets', icon: '📋', path: '/dashboard/jsu-builder', visible: true, requiredRole: 'PEMBANGUN_JSU' },
    ],
  },
  {
    id: 'items',
    name: 'Items',
    icon: '✏️',
    visible: true,
    items: [
      { id: 'item-bank', name: 'Item Bank', icon: '✏️', path: '/dashboard/item-bank', visible: true, requiredRole: 'PEMBANGUN_ITEM_SOALAN' },
      { id: 'item-validation', name: 'Validation', icon: '✓', path: '/dashboard/item-validation', visible: true, requiredRole: 'PENGAJAR_VALIDATOR' },
    ],
  },
  {
    id: 'examSets',
    name: 'Exam Sets',
    icon: '📝',
    visible: true,
    items: [
      { id: 'set-generator', name: 'Generator', icon: '📝', path: '/dashboard/set-generator', visible: true, requiredRole: 'PEMBANGUN_SET_SOALAN' },
    ],
  },
]

const menuSections = ref<MenuSection[]>([...defaultMenuSections])
const expandedSections = reactive<Record<string, boolean>>({})

// Initialize expanded sections
defaultMenuSections.forEach(section => {
  expandedSections[section.id] = true
})

const loadMenuSettings = () => {
  const saved = localStorage.getItem('menuSettings')
  if (saved) {
    try {
      menuSections.value = JSON.parse(saved)
    } catch (e) {
      console.error('Failed to load menu settings:', e)
      menuSections.value = [...defaultMenuSections]
    }
  }
}

const loadExpandedState = () => {
  const saved = localStorage.getItem('sidebarSections')
  if (saved) {
    try {
      const parsed = JSON.parse(saved)
      Object.assign(expandedSections, parsed)
    } catch (e) {
      console.error('Failed to load sidebar state:', e)
    }
  }
}

onMounted(() => {
  loadExpandedState()
  loadMenuSettings()
  
  // Listen for storage changes (from menu settings page)
  window.addEventListener('storage', (e) => {
    if (e.key === 'menuSettings') {
      loadMenuSettings()
    }
  })
})

const toggleSection = (sectionId: string) => {
  expandedSections[sectionId] = !expandedSections[sectionId]
  localStorage.setItem('sidebarSections', JSON.stringify(expandedSections))
}

// Check if user can access a menu item
const canAccessItem = (item: MenuItem): boolean => {
  if (!item.requiredRole) return true
  return hasRole(item.requiredRole)
}

// Filter sections and items based on visibility and user role
const visibleMenuSections = computed(() => {
  return menuSections.value
    .filter(section => section.visible)
    .map(section => ({
      ...section,
      visibleItems: section.items.filter(item => item.visible && canAccessItem(item))
    }))
    .filter(section => section.visibleItems.length > 0)
})

const navLinkClass = (itemId: string) => {
  const isActive = router.currentRoute.value.path.includes(itemId)
  return ['flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-all ml-2', isActive ? 'bg-white text-blue-600 shadow-md' : 'text-blue-100 hover:bg-blue-500/50 hover:text-white']
}

const pageTitle = computed(() => {
  const titles: Record<string, string> = {
    '/dashboard': 'Dashboard', '/dashboard/home': 'Dashboard', '/dashboard/moduls': 'Modules Management',
    '/dashboard/noss': 'NOSS Management', '/dashboard/kursus': 'Courses Management', '/dashboard/topics': 'Topics Management',
    '/dashboard/users': 'Users Management', '/dashboard/roles': 'Roles Management', '/dashboard/menu-settings': 'Menu Settings',
    '/dashboard/jsu-builder': 'JSU Builder', '/dashboard/item-bank': 'Item Bank', '/dashboard/item-validation': 'Item Validation',
    '/dashboard/set-generator': 'Exam Set Generator'
  }
  return titles[router.currentRoute.value.path] || 'Dashboard'
})

const userName = computed(() => authStore.user?.nama || 'User')
const userInitial = computed(() => userName.value.charAt(0).toUpperCase())
const hasRole = (role: string): boolean => authStore.user?.role === 'SUPER_ADMIN' || authStore.user?.role === role
const handleLogout = async () => { authStore.logout(); await router.push('/login') }
const toggleDarkMode = () => themeStore.toggleTheme()
</script>

<style scoped>
.slide-enter-active, .slide-leave-active { transition: all 0.3s ease; max-height: 500px; overflow: hidden; }
.slide-enter-from, .slide-leave-to { max-height: 0; opacity: 0; }
.overflow-y-auto::-webkit-scrollbar { width: 6px; }
.overflow-y-auto::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.1); border-radius: 10px; }
.overflow-y-auto::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.3); border-radius: 10px; }
.overflow-y-auto::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.5); }
</style>
