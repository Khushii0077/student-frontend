<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'

const router = useRouter()

/* STATE */
const students = ref([])
const search = ref('')
const currentPage = ref(1)
const lastPage = ref(1)
const loading = ref(false)

/* FETCH STUDENTS */
const fetchStudents = async (page = 1) => {
  loading.value = true
  try {
    const res = await api.get('/students', {
      params: {
        page,
        search: search.value
      }
    })

    students.value = res.data.data
    currentPage.value = res.data.current_page
    lastPage.value = res.data.last_page
  } catch (error) {
    console.error('Error fetching students', error)
  } finally {
    loading.value = false
  }
}

/* INITIAL LOAD */
onMounted(() => {
  fetchStudents()
})

/*  SEARCH WATCH (FIXED + OPTIMIZED) */
let searchTimeout = null
watch(search, () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1   //  reset page on search
    fetchStudents(1)
  }, 500) //  debounce (0.5 sec)
})

/* DELETE STUDENT */
const deleteStudent = async (id) => {
  if (confirm('Are you sure you want to delete this student?')) {
    await api.delete(`/students/${id}`)
    fetchStudents(currentPage.value)
  }
}

/* PAGINATION */
const nextPage = () => {
  if (currentPage.value < lastPage.value) {
    fetchStudents(currentPage.value + 1)
  }
}

const prevPage = () => {
  if (currentPage.value > 1) {
    fetchStudents(currentPage.value - 1)
  }
}
</script>




<template>
  <div class="container mt-4">

    <!-- SEARCH + CREATE -->
    <div class="d-flex justify-content-between mb-3">
      <input
        v-model="search"
        class="form-control w-50"
        placeholder="Search students..."
      />

      <button class="btn btn-primary" @click="router.push('/create')">
        Create Student
      </button>
    </div>

    <!-- TABLE -->
    <table class="table table-bordered table-striped">
      <thead class="table-dark">
        <tr>
          <th>Name</th>
          <th>Age</th>
          <th>Email</th>
          <th>Gender</th>
          <th>Course</th>
          <th>Skills</th>
          <th width="180">Action</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="s in students" :key="s.id">
          <td>{{ s.name }}</td>
          <td>{{ s.age }}</td>
          <td>{{ s.email }}</td>

          <!-- GENDER -->
          <td>
            {{ s.gender?.is_male === 1 ? 'Male' : 'Female' }}
          </td>

          <!-- COURSE -->
          <td>
            {{ s.course?.course_name }}
          </td>

          <!-- SKILLS -->
          <td>
            <template v-if="s.skills && s.skills.length">
              {{ s.skills.join(', ') }}
            </template>
            <span v-else class="text-muted">No skills</span>
          </td>

          <!-- ACTION -->
          <td>
            <button
              class="btn btn-sm btn-warning me-2"
              @click="router.push(`/edit/${s.id}`)"
            >
              Edit
            </button>

            <button
              class="btn btn-sm btn-danger"
              @click="deleteStudent(s.id)"
            >
              Delete
            </button>
          </td>
        </tr>

        <!-- NO DATA -->
        <tr v-if="!students.length && !loading">
          <td colspan="7" class="text-center">No students found</td>
        </tr>

        <!-- LOADING -->
        <!-- <tr v-if="loading">
          <td colspan="7" class="text-center">Loading...</td>
        </tr> -->
      </tbody>
    </table>

    <!-- PAGINATION -->
    <div class="d-flex justify-content-center align-items-center gap-3">
      <button class="btn btn-secondary" @click="prevPage" :disabled="currentPage === 1">
        Prev
      </button>

      <span>Page {{ currentPage }} of {{ lastPage }}</span>

      <button class="btn btn-secondary" @click="nextPage" :disabled="currentPage === lastPage">
        Next
      </button>
    </div>

  </div>
</template>
