// src/router/index.ts
import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: {
      requiresAuth: false
    }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/auth/RegisterView.vue'),
    meta: {
      requiresAuth: false
    }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/dashboard/home',
    meta: {
      requiresAuth: true
    },
    children: [
      {
        path: '',
        redirect: '/dashboard/home'
      },
      {
        path: 'home',
        name: 'DashboardHome',
        component: () => import('@/views/dashboard/DashboardView.vue')
      },
      {
        path: 'moduls',
        name: 'ModulsManagement',
        component: () => import('@/views/modul/ModulListView.vue'),
        meta: {
          roles: ['ADMIN']
        }
      },
      {
        path: 'moduls/create',
        name: 'CreateModul',
        component: () => import('@/views/modul/ModulFormView.vue'),
        meta: {
          roles: ['ADMIN']
        }
      },
      {
        path: 'moduls/:id',
        name: 'ModulDetail',
        component: () => import('@/views/modul/ModulDetailView.vue')
      },
      {
        path: 'jsu-builder',
        name: 'JsuBuilder',
        component: () => import('@/views/jsu/JsuBuilderView.vue'),
        meta: {
          roles: ['PEMBANGUN_JSU']
        }
      },
      {
        path: 'jsu-sets/:id',
        name: 'JsuDetail',
        component: () => import('@/views/jsu/JsuDetailView.vue'),
        meta: {
          roles: ['PEMBANGUN_JSU']
        }
      },
      {
        path: 'item-bank',
        name: 'ItemBank',
        component: () => import('@/views/items/ItemBankView.vue'),
        meta: {
          roles: ['PEMBANGUN_ITEM_SOALAN']
        }
      },
      {
        path: 'item-validation',
        name: 'ItemValidation',
        component: () => import('@/views/items/ItemValidationView.vue'),
        meta: {
          roles: ['PENGAJAR_VALIDATOR']
        }
      },
      {
        path: 'set-generator',
        name: 'SetGenerator',
        component: () => import('@/views/sets/SetGeneratorView.vue'),
        meta: {
          roles: ['PEMBANGUN_SET_SOALAN']
        }
      },
      {
        path: 'noss',
        name: 'NossManagement',
        component: () => import('@/views/master-data/NossListView.vue'),
        meta: {
          roles: ['ADMIN', 'SUPER_ADMIN']
        }
      },
      {
        path: 'kursus',
        name: 'KursusManagement',
        component: () => import('@/views/master-data/KursusListView.vue'),
        meta: {
          roles: ['ADMIN', 'SUPER_ADMIN']
        }
      },
      {
        path: 'topics',
        name: 'TopicsManagement',
        component: () => import('@/views/master-data/TopicsListView.vue'),
        meta: {
          roles: ['ADMIN', 'SUPER_ADMIN']
        }
      },
      {
        path: 'users',
        name: 'UsersManagement',
        component: () => import('@/views/users/UsersView.vue'),
        meta: {
          roles: ['ADMIN', 'SUPER_ADMIN']
        }
      },
      {
        path: 'roles',
        name: 'RolesManagement',
        component: () => import('@/views/roles/RolesView.vue'),
        meta: {
          roles: ['SUPER_ADMIN']
        }
      },
      {
        path: 'menu-settings',
        name: 'MenuSettings',
        component: () => import('@/views/system/MenuSettingsView.vue'),
        meta: {
          roles: ['SUPER_ADMIN']
        }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else if (to.meta.roles) {
    // SUPER_ADMIN can access everything
    const userRole = authStore.user?.role
    if (userRole === 'SUPER_ADMIN' || to.meta.roles.includes(userRole)) {
      next()
    } else {
      next({ name: 'DashboardHome' })
    }
  } else if (!to.meta.requiresAuth && authStore.isAuthenticated && to.name === 'Login') {
    next({ name: 'DashboardHome' })
  } else {
    next()
  }
})

export default router
