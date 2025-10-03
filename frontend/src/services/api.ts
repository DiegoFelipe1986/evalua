import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Tipos TypeScript para las entidades
export interface Course {
  _id: string;
  name: string;
  description?: string;
  code: string;
  maxStudents: number;
  createdAt: string;
  updatedAt: string;
  students?: Student[];
}

export interface Student {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  createdAt: string;
  updatedAt: string;
  course: string | Course; // ObjectId del curso o objeto Course cuando se hace populate
}

export interface CreateCourseDto {
  name: string;
  description?: string;
  code: string;
  maxStudents: number;
}

export interface UpdateCourseDto {
  name?: string;
  description?: string;
  code?: string;
  maxStudents?: number;
}

export interface CreateStudentDto {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  course: string; // ObjectId del curso
}

export interface UpdateStudentDto {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  course?: string; // ObjectId del curso
}

export interface DiversityStats {
  totalStudents: number;
  uniqueDomains: number;
  diversityIndex: number;
  domainDistribution: Record<string, number>;
}

// Interfaces para paginación
export interface PaginatedResponse<T> {
  courses: T[];
  total: number;
  page: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Servicios de API
export const coursesApi = {
  getAll: (page: number = 1, limit: number = 10, search?: string) => 
    api.get<PaginatedResponse<Course>>(`/courses?page=${page}&limit=${limit}${search ? `&search=${encodeURIComponent(search)}` : ''}`),
  getById: (id: string) => api.get<Course>(`/courses/${id}`),
  create: (data: CreateCourseDto) => api.post<Course>('/courses', data),
  update: (id: string, data: UpdateCourseDto) => api.patch<Course>(`/courses/${id}`, data),
  delete: (id: string) => api.delete(`/courses/${id}`),
  getDiversityStats: (id: string) => api.get<DiversityStats>(`/courses/${id}/diversity`),
  addStudent: (courseId: string, studentId: string) => api.post(`/courses/${courseId}/students/${studentId}`),
  removeStudent: (courseId: string, studentId: string) => api.delete(`/courses/${courseId}/students/${studentId}`),
};

export const studentsApi = {
  getAll: (courseId?: string) => {
    const params = courseId ? { courseId } : {};
    return api.get<Student[]>('/students', { params });
  },
  getById: (id: string) => api.get<Student>(`/students/${id}`),
  create: (data: CreateStudentDto) => api.post<Student>('/students', data),
  update: (id: string, data: UpdateStudentDto) => api.patch<Student>(`/students/${id}`, data),
  delete: (id: string) => api.delete(`/students/${id}`),
  getDiversityStats: () => api.get<DiversityStats>('/students/diversity'),
};

// Interceptor para manejo de errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 400) {
      throw new Error(error.response.data.message || 'Solicitud inválida');
    }
    if (error.response?.status === 404) {
      throw new Error('Recurso no encontrado');
    }
    if (error.response?.status === 500) {
      throw new Error('Error interno del servidor');
    }
    throw error;
  }
);
