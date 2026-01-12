<template>
  <div class="p-6">
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-800">⚙️ Menu Settings</h1>
      <p class="text-gray-600 mt-1">Customize sidebar menu appearance and order</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Menu Items Management -->
      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-bold text-gray-800 mb-4">📋 Menu Structure</h2>
        
        <div class="space-y-3">
          <div
            v-for="(section, index) in menuSections"
            :key="section.id"
            class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div class="flex items-start justify-between mb-3">
              <div class="flex items-center gap-3">
                <button
                  @click="moveSection(index, -1)"
                  :disabled="index === 0"
                  class="p-1 hover:bg-gray-100 rounded disabled:opacity-30"
                >
                  ▲
                </button>
                <button
                  @click="moveSection(index, 1)"
                  :disabled="index === menuSections.length - 1"
                  class="p-1 hover:bg-gray-100 rounded disabled:opacity-30"
                >
                  ▼
                </button>
                <div>
                  <h3 class="font-semibold">{{ section.icon }} {{ section.name }}</h3>
                  <p class="text-xs text-gray-500">{{ section.items.length }} items</p>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <label class="flex items-center gap-2">
                  <input
                    v-model="section.visible"
                    type="checkbox"
                    class="rounded text-blue-600"
                  />
                  <span class="text-sm text-gray-600">Visible</span>
                </label>
              </div>
            </div>

            <!-- Section Items -->
            <div class="ml-8 space-y-2">
              <div
                v-for="(item, itemIndex) in section.items"
                :key="item.id"
                class="flex items-center justify-between p-2 bg-gray-50 rounded"
              >
                <div class="flex items-center gap-2">
                  <button
                    @click="moveItem(index, itemIndex, -1)"
                    :disabled="itemIndex === 0"
                    class="text-xs p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                  >
                    ▲
                  </button>
                  <button
                    @click="moveItem(index, itemIndex, 1)"
                    :disabled="itemIndex === section.items.length - 1"
                    class="text-xs p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                  >
                    ▼
                  </button>
                  <span class="text-sm">{{ item.icon }} {{ item.name }}</span>
                </div>
                <label class="flex items-center">
                  <input
                    v-model="item.visible"
                    type="checkbox"
                    class="rounded text-blue-600"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-6 flex gap-3">
          <button
            @click="saveMenuSettings"
            class="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            💾 Save Changes
          </button>
          <button
            @click="resetToDefault"
            class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            🔄 Reset to Default
          </button>
        </div>
      </div>

      <!-- Preview -->
      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-bold text-gray-800 mb-4">👁️ Preview</h2>
        
        <div class="border-2 border-gray-300 rounded-lg p-4 bg-gradient-to-b from-blue-600 to-blue-700 text-white">
          <div class="text-sm font-semibold mb-4 text-blue-100">Sidebar Preview</div>
          
          <div class="space-y-2">
            <div class="flex items-center gap-2 px-3 py-2 bg-white text-blue-600 rounded-lg shadow-md">
              <span>📊</span>
              <span class="text-sm font-medium">Dashboard</span>
            </div>

            <div v-for="section in visibleSections" :key="section.id" class="mt-3">
              <div class="px-3 py-1.5 text-xs font-semibold text-blue-200 uppercase">
                {{ section.icon }} {{ section.name }}
              </div>
              <div class="mt-1 space-y-1">
                <div
                  v-for="item in section.visibleItems"
                  :key="item.id"
                  class="flex items-center gap-2 px-3 py-2 ml-2 text-blue-100 hover:bg-blue-500/50 rounded-lg text-sm transition-colors"
                >
                  <span>{{ item.icon }}</span>
                  <span>{{ item.name }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div class="text-sm font-medium text-blue-800 mb-1">💡 Tips:</div>
          <ul class="text-xs text-blue-700 space-y-1">
            <li>• Use ▲▼ buttons to reorder sections and items</li>
            <li>• Toggle visibility checkboxes to show/hide items</li>
            <li>• Changes are saved to your browser</li>
            <li>• Reset to default if needed</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

interface MenuItem {
  id: string;
  name: string;
  icon: string;
  path: string;
  visible: boolean;
  requiredRole?: string;
}

interface MenuSection {
  id: string;
  name: string;
  icon: string;
  visible: boolean;
  items: MenuItem[];
}

const menuSections = ref<MenuSection[]>([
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
      { id: 'menu', name: 'Menu Settings', icon: '⚙️', path: '/dashboard/menu-settings', visible: true, requiredRole: 'SUPER_ADMIN' },
    ],
  },
  {
    id: 'jsu',
    name: 'JSU Builder',
    icon: '📋',
    visible: true,
    items: [
      { id: 'jsuSets', name: 'JSU Sets', icon: '📋', path: '/dashboard/jsu-builder', visible: true, requiredRole: 'PEMBANGUN_JSU' },
    ],
  },
  {
    id: 'items',
    name: 'Items',
    icon: '✏️',
    visible: true,
    items: [
      { id: 'itemBank', name: 'Item Bank', icon: '✏️', path: '/dashboard/item-bank', visible: true, requiredRole: 'PEMBANGUN_ITEM_SOALAN' },
      { id: 'validation', name: 'Validation', icon: '✓', path: '/dashboard/item-validation', visible: true, requiredRole: 'PENGAJAR_VALIDATOR' },
    ],
  },
  {
    id: 'examSets',
    name: 'Exam Sets',
    icon: '📝',
    visible: true,
    items: [
      { id: 'setGenerator', name: 'Generator', icon: '📝', path: '/dashboard/set-generator', visible: true, requiredRole: 'PEMBANGUN_SET_SOALAN' },
    ],
  },
]);

// Load saved settings
const loadSavedSettings = () => {
  const saved = localStorage.getItem('menuSettings');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      menuSections.value = parsed;
    } catch (e) {
      console.error('Failed to load menu settings:', e);
    }
  }
};

loadSavedSettings();

const visibleSections = computed(() => {
  return menuSections.value
    .filter(section => section.visible)
    .map(section => ({
      ...section,
      visibleItems: section.items.filter(item => item.visible),
    }));
});

const moveSection = (index: number, direction: number) => {
  const newIndex = index + direction;
  if (newIndex < 0 || newIndex >= menuSections.value.length) return;

  const temp = menuSections.value[index];
  menuSections.value[index] = menuSections.value[newIndex];
  menuSections.value[newIndex] = temp;
};

const moveItem = (sectionIndex: number, itemIndex: number, direction: number) => {
  const section = menuSections.value[sectionIndex];
  const newIndex = itemIndex + direction;
  if (newIndex < 0 || newIndex >= section.items.length) return;

  const temp = section.items[itemIndex];
  section.items[itemIndex] = section.items[newIndex];
  section.items[newIndex] = temp;
};

const saveMenuSettings = () => {
  localStorage.setItem('menuSettings', JSON.stringify(menuSections.value));
  
  // Dispatch custom event to notify MainLayout
  window.dispatchEvent(new StorageEvent('storage', {
    key: 'menuSettings',
    newValue: JSON.stringify(menuSections.value),
    url: window.location.href
  }));
  
  alert('✅ Menu settings saved successfully! Refreshing...');
  
  // Reload page to apply changes immediately
  setTimeout(() => {
    window.location.reload();
  }, 500);
};

const resetToDefault = () => {
  if (!confirm('Are you sure you want to reset menu to default settings?')) return;

  localStorage.removeItem('menuSettings');
  loadSavedSettings();
  
  // If nothing saved, reset to default
  if (!localStorage.getItem('menuSettings')) {
    location.reload();
  }
};
</script>
