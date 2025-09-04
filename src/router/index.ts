import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const Main   = () => import('@/layouts/Main.vue')
const Dashboard    = () => import('@/pages/Dashboard.vue')
const Charts       = () => import('@/components/Charts.vue')
const StationDetail= () => import('@/components/StationDetail.vue')

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: Main,            // <— bắt buộc có layout cha
    children: [
      { path: '', redirect: '/dashboard' },
      { path: 'dashboard', name: 'Dashboard', component: Dashboard },
      { path: 'charts', name: 'Charts', component: Charts },
      // src/router/index.ts
        { path: 'station/:id', name: 'StationDetail', component: () => import('@/pages/StationDetail.vue'), props: true }

    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' }, // phòng 404
]

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})
