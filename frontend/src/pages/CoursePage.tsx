import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { coursesApi, CreateCourseDto } from '../services/api';
import { Header } from '../components/Header';
import { CourseModal } from '../components/CourseModal';

export const CoursePage: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [courseModalOpen, setCourseModalOpen] = useState(false);

  const queryClient = useQueryClient();

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Queries
  const { data: coursesResponse, isLoading: coursesLoading, error: coursesError } = useQuery({
    queryKey: ['courses', currentPage, debouncedSearchTerm],
    queryFn: () => coursesApi.getAll(currentPage, 9, debouncedSearchTerm).then(res => res.data),
  });

  const courses = coursesResponse?.courses || [];
  const pagination = coursesResponse ? {
    total: coursesResponse.total,
    totalPages: coursesResponse.totalPages,
    hasNext: coursesResponse.hasNext,
    hasPrev: coursesResponse.hasPrev,
    page: coursesResponse.page
  } : null;

  // Mutations
  const createCourseMutation = useMutation({
    mutationFn: (data: CreateCourseDto) => coursesApi.create(data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setCourseModalOpen(false);
    },
  });

  const handleCreateCourse = () => {
    setCourseModalOpen(true);
  };

  const handleSaveCourse = async (data: any) => {
    createCourseMutation.mutate(data as CreateCourseDto);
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

  if (coursesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <Header />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (coursesError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-red-800">Error al cargar los cursos</h2>
            <p className="text-red-600 mt-2">Por favor, intenta de nuevo más tarde.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestión de Cursos</h1>
          <p className="text-gray-600">Administra y organiza todos tus cursos</p>
        </div>

        {/* Search and Add Button */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar cursos..."
                  value={searchTerm}
                  onChange={(e) => {
                    e.preventDefault();
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                    }
                  }}
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
              {searchTerm !== debouncedSearchTerm && (
                <div className="text-xs text-gray-500 mt-2">Buscando...</div>
              )}
            </div>
            <button
              onClick={handleCreateCourse}
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nuevo Curso
            </button>
          </div>
        </div>

        {/* Courses Grid */}
        {courses.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-12 border border-white/20 shadow-lg text-center">
            <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No hay cursos</h3>
            <p className="text-gray-600 mb-6">Comienza creando tu primer curso</p>
            <button
              onClick={handleCreateCourse}
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Crear Primer Curso
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {courses.map((course) => {
                const colors = getCourseColor(course.code);
                return (
                  <Link
                    key={course._id}
                    to={`/course/${course._id}`}
                    className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-1"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${colors.pill} ${colors.pillText}`}>
                            {course.code}
                          </span>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900">{course.name}</h3>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {course.students?.length || 0}/{course.maxStudents}
                        </span>
                      </div>
                    </div>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                  
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-500">
                        {course.students?.length || 0} estudiantes
                      </div>
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Página {pagination.page} de {pagination.totalPages} ({pagination.total} cursos)
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={!pagination.hasPrev}
                      className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Anterior
                    </button>
                    <button
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={!pagination.hasNext}
                      className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Siguiente
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Course Modal */}
      <CourseModal
        isOpen={courseModalOpen}
        onClose={() => setCourseModalOpen(false)}
        onSave={handleSaveCourse}
        course={null}
      />
    </div>
  );
};
