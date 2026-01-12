<template>
  <div class="p-6">
    <!-- Header -->
    <div class="mb-6 flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">🔐 Role Management</h1>
        <p class="text-gray-600 mt-1">Manage roles and their permissions</p>
      </div>
      <button
        @click="showAddModal = true"
        class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
      >
        <span>+</span>
        <span>Add Role</span>
      </button>
    </div>

    <!-- Roles Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="role in roles"
        :key="role.id"
        class="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow"
      >
        <div class="flex justify-between items-start mb-4">
          <div>
            <h3 class="text-lg font-bold text-gray-800">{{ role.name }}</h3>
            <p class="text-sm text-gray-500 mt-1">{{ role.description || 'No description' }}</p>
          </div>
          <span
            v-if="role.isSystem"
            class="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded"
          >
            System
          </span>
        </div>

        <div class="mb-4">
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <span>👥 {{ role._count?.users || 0 }} users</span>
            <span>•</span>
            <span>🔑 {{ role.permissions?.length || 0 }} permissions</span>
          </div>
        </div>

        <div class="flex gap-2">
          <button
            @click="viewPermissions(role)"
            class="flex-1 px-3 py-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 text-sm"
          >
            View Permissions
          </button>
          <button
            v-if="!role.isSystem"
            @click="editRole(role)"
            class="px-3 py-2 bg-gray-50 text-gray-600 rounded hover:bg-gray-100"
          >
            Edit
          </button>
          <button
            v-if="!role.isSystem"
            @click="deleteRole(role.id)"
            class="px-3 py-2 bg-red-50 text-red-600 rounded hover:bg-red-100"
          >
            Delete
          </button>
        </div>
      </div>
    </div>

    <!-- Add/Edit Role Modal -->
    <div
      v-if="showAddModal || showEditModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 class="text-xl font-bold mb-4">{{ showEditModal ? 'Edit Role' : 'Add New Role' }}</h2>
        <form @submit.prevent="showEditModal ? updateRole() : createRole()">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Role Name</label>
              <input
                v-model="formData.name"
                type="text"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                v-model="formData.description"
                rows="2"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              ></textarea>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Permissions</label>
              <div class="space-y-3 max-h-60 overflow-y-auto border border-gray-200 rounded-lg p-3">
                <div v-for="module in availableModules" :key="module" class="border-b pb-2">
                  <div class="font-medium text-sm mb-2">{{ module }}</div>
                  <div class="flex flex-wrap gap-2">
                    <label
                      v-for="action in availableActions"
                      :key="`${module}-${action}`"
                      class="flex items-center gap-1 text-sm"
                    >
                      <input
                        type="checkbox"
                        :checked="isPermissionSelected(module, action)"
                        @change="togglePermission(module, action)"
                        class="rounded text-blue-600"
                      />
                      <span>{{ action }}</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-6 flex justify-end gap-3">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {{ showEditModal ? 'Update' : 'Create' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- View Permissions Modal -->
    <div
      v-if="showPermissionsModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-bold">{{ selectedRole?.name }} - Permissions</h2>
          <button @click="showPermissionsModal = false" class="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>

        <div v-if="selectedRole?.permissions && selectedRole.permissions.length > 0">
          <div class="space-y-2">
            <div
              v-for="perm in selectedRole.permissions"
              :key="perm.id"
              class="flex items-center justify-between p-3 bg-gray-50 rounded"
            >
              <div>
                <span class="font-medium">{{ perm.module }}</span>
                <span class="text-gray-500 mx-2">→</span>
                <span class="text-blue-600">{{ perm.action }}</span>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="text-center py-8 text-gray-500">
          No permissions assigned to this role
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import apiClient from '@/api/client';

interface Permission {
  id: string;
  module: string;
  action: string;
}

interface Role {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: Permission[];
  _count?: {
    users: number;
  };
}

const roles = ref<Role[]>([]);
const showAddModal = ref(false);
const showEditModal = ref(false);
const showPermissionsModal = ref(false);
const selectedRole = ref<Role | null>(null);
const editingRoleId = ref<string | null>(null);

const availableModules = ref<string[]>([]);
const availableActions = ref<string[]>([]);

const formData = ref({
  name: '',
  description: '',
  permissions: [] as { module: string; action: string }[],
});

onMounted(async () => {
  await fetchRoles();
  await fetchAvailablePermissions();
});

async function fetchRoles() {
  try {
    const response = await apiClient.get('/roles');
    roles.value = response.data;
  } catch (error) {
    console.error('Failed to fetch roles:', error);
  }
}

async function fetchAvailablePermissions() {
  try {
    const response = await apiClient.get('/roles/available-permissions');
    availableModules.value = response.data.modules;
    availableActions.value = response.data.actions;
  } catch (error) {
    console.error('Failed to fetch available permissions:', error);
  }
}

function isPermissionSelected(module: string, action: string): boolean {
  return formData.value.permissions.some(
    (p) => p.module === module && p.action === action
  );
}

function togglePermission(module: string, action: string) {
  const index = formData.value.permissions.findIndex(
    (p) => p.module === module && p.action === action
  );

  if (index > -1) {
    formData.value.permissions.splice(index, 1);
  } else {
    formData.value.permissions.push({ module, action });
  }
}

async function createRole() {
  try {
    await apiClient.post('/roles', formData.value);
    await fetchRoles();
    closeModal();
  } catch (error: any) {
    alert(error.response?.data?.message || 'Failed to create role');
  }
}

function editRole(role: Role) {
  editingRoleId.value = role.id;
  formData.value = {
    name: role.name,
    description: role.description || '',
    permissions: role.permissions.map((p) => ({
      module: p.module,
      action: p.action,
    })),
  };
  showEditModal.value = true;
}

async function updateRole() {
  try {
    await apiClient.patch(`/roles/${editingRoleId.value}`, formData.value);
    await fetchRoles();
    closeModal();
  } catch (error: any) {
    alert(error.response?.data?.message || 'Failed to update role');
  }
}

async function deleteRole(id: string) {
  if (!confirm('Are you sure you want to delete this role?')) return;

  try {
    await apiClient.delete(`/roles/${id}`);
    await fetchRoles();
  } catch (error: any) {
    alert(error.response?.data?.message || 'Failed to delete role');
  }
}

function viewPermissions(role: Role) {
  selectedRole.value = role;
  showPermissionsModal.value = true;
}

function closeModal() {
  showAddModal.value = false;
  showEditModal.value = false;
  editingRoleId.value = null;
  formData.value = {
    name: '',
    description: '',
    permissions: [],
  };
}
</script>
