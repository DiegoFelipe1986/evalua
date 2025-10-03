import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { studentsApi, coursesApi, Student, CreateStudentDto, UpdateStudentDto } from '../services/api';
import { Header } from '../components/Header';
import { StudentModal } from '../components/StudentModal';

export const StudentsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const queryClient = useQueryClient();

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Queries
  const { data: students, isLoading: studentsLoading, error: studentsError } = useQuery({
    queryKey: ['students', debouncedSearchTerm],
    queryFn: () => studentsApi.getAll().then(res => res.data),
  });

  const { data: courses } = useQuery({
    queryKey: ['courses'],
    queryFn: () => coursesApi.getAll(1, 100).then(res => res.data.courses),
  });

  // Filter students based on search term
  const filteredStudents = useMemo(() => {
    if (!students || !debouncedSearchTerm) return students || [];
    
    const searchLower = debouncedSearchTerm.toLowerCase();
    return students.filter(student => 
      student.firstName.toLowerCase().includes(searchLower) ||
      student.lastName.toLowerCase().includes(searchLower) ||
      student.email.toLowerCase().includes(searchLower) ||
      (typeof student.course === 'object' ? student.course.name : '').toLowerCase().includes(searchLower) ||
      (typeof student.course === 'object' ? student.course.code : '').toLowerCase().includes(searchLower)
    );
  }, [students, debouncedSearchTerm]);

  // Mutations
  const createStudentMutation = useMutation({
    mutationFn: (data: CreateStudentDto) => studentsApi.create(data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setStudentModalOpen(false);
    },
  });

  const updateStudentMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateStudentDto }) => 
      studentsApi.update(id, data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setStudentModalOpen(false);
      setEditingStudent(null);
    },
  });

  const deleteStudentMutation = useMutation({
    mutationFn: (studentId: string) => studentsApi.delete(studentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setIsDeleting(null);
    },
  });

  // Handlers
  const handleAddStudent = () => {
    setEditingStudent(null);
    setStudentModalOpen(true);
  };

  const handleEditStudent = (student: Student) => {
    setEditingStudent(student);
    setStudentModalOpen(true);
  };

  const handleDeleteStudent = async (studentId: string) => {
    const confirmed = window.confirm('¿Estás seguro de que quieres eliminar este estudiante?');
    if (confirmed) {
      setIsDeleting(studentId);
      deleteStudentMutation.mutate(studentId);
    }
  };

  const handleSaveStudent = async (data: any) => {
    if (editingStudent) {
      updateStudentMutation.mutate({ id: editingStudent._id, data: data as UpdateStudentDto });
    } else {
      createStudentMutation.mutate(data as CreateStudentDto);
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

  if (studentsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <Header />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (studentsError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-red-800">Error al cargar los estudiantes</h2>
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
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestión de Estudiantes</h1>
              <p className="text-gray-600">Visualiza y administra todos los estudiantes</p>
            </div>
            <button
              onClick={handleAddStudent}
              className="mt-4 sm:mt-0 inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nuevo Estudiante
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg mb-6">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar estudiantes por nombre, email o curso..."
              value={searchTerm}
              onChange={(e) => {
                e.preventDefault();
                setSearchTerm(e.target.value);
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

        {/* Students List */}
        {filteredStudents.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-12 border border-white/20 shadow-lg text-center">
            <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {students?.length === 0 ? 'No hay estudiantes' : 'No se encontraron estudiantes'}
            </h3>
            <p className="text-gray-600 mb-6">
              {students?.length === 0 
                ? 'Los estudiantes aparecerán aquí una vez que se agreguen a los cursos'
                : 'Intenta con otros términos de búsqueda'
              }
            </p>
            {students?.length === 0 && (
              <Link
                to="/course"
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                Ir a Cursos
              </Link>
            )}
          </div>
        ) : (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Estudiantes ({filteredStudents.length})
              </h3>
            </div>
            <div className="divide-y divide-gray-200">
              {filteredStudents.map((student) => (
                <div key={student._id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-sm font-semibold text-white">
                            {student.firstName.charAt(0)}{student.lastName.charAt(0)}
                          </span>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {student.firstName} {student.lastName}
                        </p>
                        <p className="text-sm text-gray-500 truncate">{student.email}</p>
                        <div className="flex items-center space-x-4 mt-1">
                          {student.phone && (
                            <p className="text-xs text-gray-500">{student.phone}</p>
                          )}
                          {student.dateOfBirth && (
                            <p className="text-xs text-gray-500">
                              {new Date(student.dateOfBirth).toLocaleDateString('es-ES')}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        {typeof student.course === 'object' ? (
                          <div className="flex flex-col items-end space-y-1">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${getCourseColor(student.course.code).pill} ${getCourseColor(student.course.code).pillText}`}>
                              {student.course.code}
                            </span>
                            <p className="text-sm font-medium text-gray-900">{student.course.name}</p>
                          </div>
                        ) : (
                          <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">Sin curso</p>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditStudent(student)}
                          className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(student._id)}
                          disabled={isDeleting === student._id}
                          className="p-2 text-gray-400 hover:text-red-600 disabled:opacity-50 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                        <Link
                          to={`/course/${typeof student.course === 'object' ? student.course._id : student.course}`}
                          className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full hover:bg-blue-200 transition-colors"
                        >
                          Ver Curso
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Student Modal */}
      <StudentModal
        isOpen={studentModalOpen}
        onClose={() => {
          setStudentModalOpen(false);
          setEditingStudent(null);
        }}
        onSave={handleSaveStudent}
        student={editingStudent}
        course={null}
        courses={courses}
      />
    </div>
  );
};
