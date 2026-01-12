<template>
  <div class="p-6">
    <!-- Header -->
    <div class="mb-6 flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">👥 User Management</h1>
        <p class="text-gray-600 mt-1">Manage system users and their access</p>
      </div>
      <button
        @click="showAddModal = true"
        class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
      >
        <span>+</span>
        <span>Add User</span>
      </button>
    </div>

    <!-- Users Table -->
    <div class="bg-white rounded-lg shadow overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              User
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Email
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Role
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Created
            </th>
            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="user in users" :key="user.id" class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="flex items-center">
                <div class="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span class="text-blue-600 font-semibold">{{ user.nama.charAt(0) }}</span>
                </div>
                <div class="ml-4">
                  <div class="text-sm font-medium text-gray-900">{{ user.nama }}</div>
                  <div class="text-sm text-gray-500">@{{ user.username }}</div>
                </div>
              </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm text-gray-900">{{ user.email }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                {{ user.dynamicRole?.name || user.role }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span
                :class="user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
              >
                {{ user.isActive ? '✓ Active' : '✗ Inactive' }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ new Date(user.createdAt).toLocaleDateString() }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <button
                @click="editUser(user)"
                class="text-indigo-600 hover:text-indigo-900 mr-3"
              >
                Edit
              </button>
              <button
                @click="toggleUserStatus(user.id, user.isActive)"
                class="text-yellow-600 hover:text-yellow-900 mr-3"
              >
                {{ user.isActive ? 'Deactivate' : 'Activate' }}
              </button>
              <button
                @click="deleteUser(user.id)"
                class="text-red-600 hover:text-red-900"
              >
                Delete
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="users.length === 0" class="text-center py-12">
        <p class="text-gray-500">No users found</p>
      </div>
    </div>

    <!-- Add/Edit User Modal -->
    <div
      v-if="showAddModal || showEditModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 class="text-xl font-bold mb-4">{{ showEditModal ? 'Edit User' : 'Add New User' }}</h2>
        <form @submit.prevent="showEditModal ? updateUser() : createUser()">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                v-model="formData.email"
                type="email"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input
                v-model="formData.username"
                type="text"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                v-model="formData.nama"
                type="text"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div v-if="!showEditModal">
              <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                v-model="formData.password"
                type="password"
                required
                minlength="6"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select
                v-model="formData.roleId"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Role</option>
                <option v-for="role in roles" :key="role.id" :value="role.id">
                  {{ role.name }}
                </option>
              </select>
            </div>
            <div class="flex items-center">
              <input
                v-model="formData.isActive"
                type="checkbox"
                id="isActive"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label for="isActive" class="ml-2 block text-sm text-gray-900">
                Active Account
              </label>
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
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import apiClient from '@/api/client';

interface User {
  id: string;
  email: string;
  username: string;
  nama: string;
  role: string;
  roleId: string | null;
  dynamicRole?: {
    id: string;
    name: string;
    description: string | null;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Role {
  id: string;
  name: string;
  description: string | null;
}

const users = ref<User[]>([]);
const roles = ref<Role[]>([]);
const showAddModal = ref(false);
const showEditModal = ref(false);
const editingUserId = ref<string | null>(null);

const formData = ref({
  email: '',
  username: '',
  nama: '',
  password: '',
  roleId: '',
  isActive: true,
});

onMounted(async () => {
  await fetchUsers();
  await fetchRoles();
});

async function fetchUsers() {
  try {
    const response = await apiClient.get('/users');
    users.value = response.data;
  } catch (error) {
    console.error('Failed to fetch users:', error);
  }
}

async function fetchRoles() {
  try {
    const response = await apiClient.get('/roles');
    roles.value = response.data;
  } catch (error) {
    console.error('Failed to fetch roles:', error);
  }
}

async function createUser() {
  try {
    await apiClient.post('/users', formData.value);
    await fetchUsers();
    closeModal();
  } catch (error: any) {
    alert(error.response?.data?.message || 'Failed to create user');
  }
}

function editUser(user: User) {
  editingUserId.value = user.id;
  formData.value = {
    email: user.email,
    username: user.username,
    nama: user.nama,
    password: '',
    roleId: user.roleId || '',
    isActive: user.isActive,
  };
  showEditModal.value = true;
}

async function updateUser() {
  try {
    const updateData: any = { ...formData.value };
    if (!updateData.password) {
      delete updateData.password;
    }
    await apiClient.patch(`/users/${editingUserId.value}`, updateData);
    await fetchUsers();
    closeModal();
  } catch (error: any) {
    alert(error.response?.data?.message || 'Failed to update user');
  }
}

async function deleteUser(id: string) {
  if (!confirm('Are you sure you want to delete this user?')) return;

  try {
    await apiClient.delete(`/users/${id}`);
    await fetchUsers();
  } catch (error: any) {
    alert(error.response?.data?.message || 'Failed to delete user');
  }
}

async function toggleUserStatus(id: string, currentStatus: boolean) {
  try {
    await apiClient.patch(`/users/${id}/toggle-active`);
    await fetchUsers();
  } catch (error: any) {
    alert(error.response?.data?.message || 'Failed to update status');
  }
}

function closeModal() {
  showAddModal.value = false;
  showEditModal.value = false;
  editingUserId.value = null;
  formData.value = {
    email: '',
    username: '',
    nama: '',
    password: '',
    roleId: '',
    isActive: true,
  };
}
</script>
