import React from 'react';
import { Student } from '../services/api';
import { LoadingSpinner } from './LoadingSpinner';

interface StudentsListProps {
  students: Student[];
  isLoading?: boolean;
}

export const StudentsList: React.FC<StudentsListProps> = ({
  students,
  isLoading = false
}) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <LoadingSpinner text="Cargando estudiantes..." />
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No hay estudiantes inscritos</h3>
          <p className="text-gray-500">Agrega estudiantes para comenzar a gestionar el curso.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Lista de Estudiantes</h3>
        <p className="text-sm text-gray-500">{students.length} estudiante{students.length !== 1 ? 's' : ''}</p>
      </div>
      
      <div className="divide-y divide-gray-200">
        {students.map((student, index) => {
          const domain = student.email.split('@')[1];
          const initials = `${student.firstName[0]}${student.lastName[0]}`.toUpperCase();
          
          return (
            <div key={student._id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {/* Avatar */}
                  <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-medium text-sm">{initials}</span>
                  </div>
                  
                  {/* Información del estudiante */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-medium text-gray-900 truncate">
                        {student.firstName} {student.lastName}
                      </h4>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {domain}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{student.email}</p>
                  </div>
                </div>
                
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
