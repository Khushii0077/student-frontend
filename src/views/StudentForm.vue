<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../services/api'

const route = useRoute()
const router = useRouter()
const id = route.params.id

const errors = ref({})


const form = ref({
  name: '',
  age: '',
  email: '',
  gender_id: '',
  course_id: '',
   skills: []
})

const genders = ref([])
const courses = ref([])
const skills = ref([])


const loadDropdowns = async () => {
  try {
    const [gendersRes, coursesRes, skillsRes] = await Promise.all([
      api.get('/genders'),
      api.get('/courses'),
      api.get('/skills')
    ])

    genders.value = gendersRes.data
    courses.value = coursesRes.data
    skills.value = skillsRes.data
  } catch (error) {
    console.error('Dropdown load failed', error)
  }
}





// const genders = [
//   { id: 1, name: 'Male' },
//   { id: 2, name: 'Female' }
// ]

// const courses = [
//   { id: 1, name: 'MCA' },
//   { id: 2, name: 'MCom' },
//   { id: 3, name: 'BSc' },
//   { id: 4, name: 'BCA' },
//   { id: 5, name: 'BCom' }
// ]

// const skillOptions = [
//   'HTML',
//   'CSS',
//   'JavaScript',
//   'Vue',
//   'Laravel',
//   'MySQL'
// ]

/* 
   LOAD DATA FOR EDIT
 */
// onMounted(async () => {
//   if (id) {
//     const res = await api.get(`/students/${id}`)
//     form.value = {
//       name: res.data.name,
//       age: res.data.age,
//       email: res.data.email,
//       gender_id: res.data.gender_id,
//       course_id: res.data.course_id,
//        skills: res.data.skills ?? []
//     }
//   }
// })

onMounted(async () => {
  await loadDropdowns()

  if (id) {
    const res = await api.get(`/students/${id}`)
    form.value = {
      name: res.data.name,
      age: res.data.age,
      email: res.data.email,
      gender_id: res.data.gender_id,
      course_id: res.data.course_id,
      skills: res.data.skills ?? []
    }
  }
})






/* 
   SAVE / UPDATE
 */
const submitForm = async () => {
  errors.value = {}

  try {
    if (id) {
      await api.put(`/students/${id}`, form.value)
      alert('Student updated successfully')
    } else {
      await api.post('/students', form.value)
      alert('Student added successfully')
    }

    router.push('/')
  } catch (e) {
    if (e.response?.status === 422) {
      errors.value = e.response.data.errors
    } else {
      alert('Server error')
    }
  }
}
</script>

<template>
  <div class="container mt-4">
    <div class="card shadow" style="max-width:500px;margin:auto;">
      <div class="card-header bg-primary text-white">
        <h4 class="mb-0">
          {{ id ? 'Edit Student' : 'Create Student' }}
        </h4>
      </div>

      <div class="card-body">
        <!-- NAME -->
        <div class="mb-3">
          <label class="form-label">Name</label>
          <input v-model="form.name" class="form-control" />
          <small class="text-danger">{{ errors.name?.[0] }}</small>
        </div>

        <!-- AGE -->
        <div class="mb-3">
          <label class="form-label">Age</label>
          <input type="number" v-model="form.age" class="form-control" />
          <small class="text-danger">{{ errors.age?.[0] }}</small>
        </div>

        <!-- EMAIL -->
        <div class="mb-3">
          <label class="form-label">Email</label>
          <input v-model="form.email" class="form-control" />
          <small class="text-danger">{{ errors.email?.[0] }}</small>
        </div>

        <!-- GENDER -->
        <div class="mb-3">
          <label class="form-label">Gender</label>
          <!-- <select v-model="form.gender_id" class="form-control">
            <option value="">Select Gender</option>
            <option
              v-for="g in genders"
              :key="g.id"
              :value="g.id"
            >
              {{ g.name }}
            </option>
          </select> -->

          <select v-model="form.gender_id" class="form-control">
  <option value="">Select Gender</option>
  <option
    v-for="g in genders"
    :key="g.id"
    :value="g.id"
  >
    {{ g.name }}
  </option>
</select>

          <small class="text-danger">{{ errors.gender_id?.[0] }}</small>
        </div>

        <!-- COURSE -->
        <div class="mb-3">
          <label class="form-label">Course</label>
          <!-- <select v-model="form.course_id" class="form-control">
            <option value="">Select Course</option>
            <option
              v-for="c in courses"
              :key="c.id"
              :value="c.id"
            >
              {{ c.name }}
            </option>
          </select> -->

         <select v-model="form.course_id" class="form-control">
  <option value="">Select Course</option>
  <option
    v-for="c in courses"
    :key="c.id"
    :value="c.id"
  >
    {{ c.course_name }}
  </option>
</select>
 
          <small class="text-danger">{{ errors.course_id?.[0] }}</small>
        </div>


        <!-- SKILLS -->
<div class="mb-3">
  <label class="form-label">Skills</label>

  <!-- <div class="d-flex flex-wrap gap-3">
    <div
      v-for="skill in skillOptions"
      :key="skill"
      class="form-check"
    >
      <input
        class="form-check-input"
        type="checkbox"
        :value="skill"
        v-model="form.skills"
        :id="skill"
      />
      <label class="form-check-label" :for="skill">
        {{ skill }}
      </label>
    </div>
  </div> -->

  <div class="d-flex flex-wrap gap-3">
  <div
    v-for="skill in skills"
    :key="skill.id"
    class="form-check"
  >
    <input
      class="form-check-input"
      type="checkbox"
      :value="skill.name"
      v-model="form.skills"
      :id="'skill-' + skill.id"
    />
    <label
      class="form-check-label"
      :for="'skill-' + skill.id"
    >
      {{ skill.name }}
    </label>
  </div>
</div>


  <small class="text-danger">{{ errors.skills?.[0] }}</small>
</div>


        <!-- ACTION BUTTONS -->
        <div class="d-flex gap-2">
          <button class="btn btn-success" @click="submitForm">
            Save
          </button>
          <button
            class="btn btn-secondary"
            @click="router.push('/')"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
