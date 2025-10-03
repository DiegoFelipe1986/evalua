import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  coursesApi, 
  studentsApi, 
  Course, 
  Student, 
  UpdateCourseDto,
  UpdateStudentDto
} from '../services/api';
import { Header } from '../components/Header';
import { StudentsList } from '../components/StudentsList';
import { DiversityGauge } from '../components/DiversityGauge';
import { CourseModal } from '../components/CourseModal';
import { StudentModal } from '../components/StudentModal';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const CourseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Queries
  const { data: course, isLoading: courseLoading, error: courseError } = useQuery({
    queryKey: ['course', id],
    queryFn: () => coursesApi.getById(id!).then(res => res.data),
    enabled: !!id,
  });

  const courseStudents = useMemo(() => {
    if (!course) return [];
    return course.students || [];
  }, [course]);

  const courseDiversityStats = useMemo(() => {
    if (!courseStudents.length) {
      return {
        totalStudents: 0,
        uniqueDomains: 0,
        diversityIndex: 0,
        domainDistribution: {}
      };
    }

    const domains = courseStudents.map(student => {
      const email = student.email || '';
      return email.split('@')[1] || 'unknown';
    });

    const domainCount = domains.reduce((acc, domain) => {
      acc[domain] = (acc[domain] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const uniqueDomains = Object.keys(domainCount).length;
    const totalStudents = courseStudents.length;
    const diversityIndex = totalStudents > 0 ? (uniqueDomains / totalStudents) * 100 : 0;

    return {
      totalStudents,
      uniqueDomains,
      diversityIndex,
      domainDistribution: domainCount
    };
  }, [courseStudents]);

  // Mutations
  const updateCourseMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCourseDto }) => 
      coursesApi.update(id, data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course', id] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setCourseModalOpen(false);
      setEditingCourse(null);
    },
    onError: (error: any) => {
      console.error('Error al actualizar curso:', error);
      const message = error?.response?.data?.message || 'Error al actualizar el curso';
      setErrorMessage(message);
      setTimeout(() => setErrorMessage(null), 5000);
    },
  });

  const deleteCourseMutation = useMutation({
    mutationFn: (id: string) => coursesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      navigate('/course');
    },
    onError: (error: any) => {
      console.error('Error al eliminar curso:', error);
      const message = error?.response?.data?.message || 'Error al eliminar el curso';
      setErrorMessage(message);
      setTimeout(() => setErrorMessage(null), 5000);
    },
  });

  const updateStudentMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateStudentDto }) => 
      studentsApi.update(id, data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course', id] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setStudentModalOpen(false);
      setEditingStudent(null);
    },
    onError: (error: any) => {
      console.error('Error al actualizar estudiante:', error);
      const message = error?.response?.data?.message || 'Error al actualizar el estudiante';
      setErrorMessage(message);
      setTimeout(() => setErrorMessage(null), 5000);
    },
  });


  // Handlers
  const handleEditCourse = () => {
    setEditingCourse(course!);
    setCourseModalOpen(true);
  };

  const handleDeleteCourse = async () => {
    if (!course) return;
    
    const confirmed = window.confirm(`¿Estás seguro de que quieres eliminar el curso "${course.name}"?`);
    if (confirmed) {
      setIsDeleting(course._id);
      deleteCourseMutation.mutate(course._id);
    }
  };

  const handleSaveCourse = async (data: any) => {
    if (editingCourse) {
      updateCourseMutation.mutate({ id: editingCourse._id, data: data as UpdateCourseDto });
    }
  };



  const handleSaveStudent = async (data: any) => {
    if (editingStudent) {
      updateStudentMutation.mutate({ id: editingStudent._id, data: data as UpdateStudentDto });
    }
  };

  // Función para generar colores basados en el código del curso
  const getCourseColor = (code: string) => {
    const colors = [
      { bg: 'bg-blue-500', text: 'text-white', pill: 'bg-blue-100', pillText: 'text-blue-800' },
      { bg: 'bg-green-500', text: 'text-white', pill: 'bg-green-100', pillText: 'text-green-800' },
      { bg: 'bg-purple-500', text: 'text-white', pill: 'bg-purple-100', pillText: 'text-purple-800' },
      { bg: 'bg-orange-500', text: 'text-white', pill: 'bg-orange-100', pillText: 'text-orange-800' },
      { bg: 'bg-pink-500', text: 'text-white', pill: 'bg-pink-100', pillText: 'text-pink-800' },
      { bg: 'bg-indigo-500', text: 'text-white', pill: 'bg-indigo-100', pillText: 'text-indigo-800' },
      { bg: 'bg-teal-500', text: 'text-white', pill: 'bg-teal-100', pillText: 'text-teal-800' },
      { bg: 'bg-red-500', text: 'text-white', pill: 'bg-red-100', pillText: 'text-red-800' },
      { bg: 'bg-yellow-500', text: 'text-white', pill: 'bg-yellow-100', pillText: 'text-yellow-800' },
      { bg: 'bg-cyan-500', text: 'text-white', pill: 'bg-cyan-100', pillText: 'text-cyan-800' }
    ];
    
    // Usar el hash del código para seleccionar un color consistente
    let hash = 0;
    for (let i = 0; i < code.length; i++) {
      hash = code.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };

  if (courseLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <Header />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (courseError || !course) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-red-800">Curso no encontrado</h2>
            <p className="text-red-600 mt-2">El curso que buscas no existe o ha sido eliminado.</p>
            <button
              onClick={() => navigate('/course')}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Volver a Cursos
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Message */}
        {errorMessage && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <p className="text-sm text-red-600 mt-1">{errorMessage}</p>
              </div>
              <button
                onClick={() => setErrorMessage(null)}
                className="ml-auto text-red-400 hover:text-red-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Back Button */}
        <button
          onClick={() => navigate('/course')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Volver a Cursos
        </button>

        {/* Course Header */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-3">
                <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold ${getCourseColor(course.code).pill} ${getCourseColor(course.code).pillText}`}>
                  {course.code}
                </span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{course.name}</h1>
              <p className="text-gray-600 text-lg">{course.description}</p>
            </div>
            <div className="flex items-center space-x-3 mt-4 lg:mt-0">
              <button
                onClick={handleEditCourse}
                disabled={updateCourseMutation.isPending}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {updateCourseMutation.isPending ? (
                  <LoadingSpinner size="sm" color="white" />
                ) : (
                  <>
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Editar
                  </>
                )}
              </button>
              <button
                onClick={handleDeleteCourse}
                disabled={isDeleting === course._id || deleteCourseMutation.isPending}
                className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                {deleteCourseMutation.isPending ? (
                  <LoadingSpinner size="sm" color="white" />
                ) : (
                  <>
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Eliminar
                  </>
                )}
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="text-sm font-medium text-blue-600">Código</div>
              <div className="text-lg font-semibold text-blue-900">{course.code}</div>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <div className="text-sm font-medium text-green-600">Estudiantes</div>
              <div className="text-lg font-semibold text-green-900">{courseStudents.length} / {course.maxStudents}</div>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="text-sm font-medium text-purple-600">Diversidad</div>
              <div className="text-lg font-semibold text-purple-900">{courseDiversityStats.diversityIndex.toFixed(1)}%</div>
            </div>
          </div>
        </div>

        {/* Diversity Gauge */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Índice de Diversidad</h3>
          <div className="flex justify-center mb-10">
            <DiversityGauge stats={courseDiversityStats} size="lg" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{courseDiversityStats.totalStudents}</div>
              <div className="text-gray-600">Total estudiantes</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{courseDiversityStats.uniqueDomains}</div>
              <div className="text-gray-600">Dominios únicos</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{courseDiversityStats.diversityIndex.toFixed(1)}%</div>
              <div className="text-gray-600">Índice de diversidad</div>
            </div>
          </div>
        </div>

        {/* Students List */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Estudiantes del Curso</h3>
          </div>
          <StudentsList
            students={courseStudents}
            isLoading={false}
          />
        </div>
      </div>

      {/* Modals */}
      <CourseModal
        isOpen={courseModalOpen}
        onClose={() => {
          setCourseModalOpen(false);
          setEditingCourse(null);
        }}
        onSave={handleSaveCourse}
        course={editingCourse}
      />

      <StudentModal
        isOpen={studentModalOpen}
        onClose={() => {
          setStudentModalOpen(false);
          setEditingStudent(null);
        }}
        onSave={handleSaveStudent}
        student={editingStudent}
        course={course}
      />
    </div>
  );
};
