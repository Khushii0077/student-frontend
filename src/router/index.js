import { createRouter, createWebHistory } from 'vue-router'
import StudentList from '../views/StudentList.vue'
import StudentForm from '../views/StudentForm.vue'

const routes = [
  { path: '/', name: 'students', component: StudentList },
  { path: '/create', name: 'create', component: StudentForm },
  { path: '/edit/:id', name: 'edit', component: StudentForm }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
