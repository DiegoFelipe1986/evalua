import React from 'react';
import { Course } from '../services/api';
import { DiversityGauge } from './DiversityGauge';

interface CourseCardProps {
  course: Course;
  onEdit: () => void;
  onDelete: () => void;
  onSelect: () => void;
  isSelected?: boolean;
  isLoading?: boolean;
}

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  onEdit,
  onDelete,
  onSelect,
  isSelected = false,
  isLoading = false
}) => {
  const studentCount = course.students?.length || 0;
  const availableSpots = course.maxStudents - studentCount;
  const isFull = availableSpots <= 0;

  // Calcular estadísticas de diversidad
  const diversityStats = {
    totalStudents: studentCount,
    uniqueDomains: course.students ? 
      new Set(course.students.map(s => s.email.split('@')[1])).size : 0,
    diversityIndex: course.students && course.students.length > 0 ?
      (new Set(course.students.map(s => s.email.split('@')[1])).size / course.students.length) * 100 : 0,
    domainDistribution: course.students ? 
      course.students.reduce((acc, s) => {
        const domain = s.email.split('@')[1];
        acc[domain] = (acc[domain] || 0) + 1;
        return acc;
      }, {} as Record<string, number>) : {}
  };

  return (
    <div 
      className={`relative bg-white rounded-xl shadow-lg border-2 transition-all duration-200 hover:shadow-xl cursor-pointer ${
        isSelected 
          ? 'border-primary-500 ring-2 ring-primary-200' 
          : 'border-gray-200 hover:border-gray-300'
      } ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}
      onClick={onSelect}
    >
      {/* Header con código del curso */}
      <div className="px-6 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">
                {course.code.substring(0, 2).toUpperCase()}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{course.name}</h3>
              <p className="text-sm text-gray-500">{course.code}</p>
            </div>
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
              title="Editar curso"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Eliminar curso"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="px-6 py-4">
        {/* Descripción */}
        {course.description && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {course.description}
          </p>
        )}

        {/* Estadísticas */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{studentCount}</div>
            <div className="text-xs text-gray-500">Estudiantes</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{course.maxStudents}</div>
            <div className="text-xs text-gray-500">Cupo Máximo</div>
          </div>
        </div>

        {/* Barra de progreso de ocupación */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Ocupación</span>
            <span>{Math.round((studentCount / course.maxStudents) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                isFull ? 'bg-red-500' : 
                studentCount / course.maxStudents > 0.8 ? 'bg-yellow-500' : 'bg-green-500'
              }`}
              style={{ width: `${Math.min((studentCount / course.maxStudents) * 100, 100)}%` }}
            />
          </div>
        </div>

        {/* Gauge de diversidad */}
        <div className="flex items-center justify-center">
          <DiversityGauge stats={diversityStats} size="md" />
        </div>
      </div>

      {/* Footer con estado */}
      <div className="px-6 py-3 bg-gray-50 rounded-b-xl">
        <div className="flex items-center justify-between">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            isFull 
              ? 'bg-red-100 text-red-800' 
              : studentCount === 0 
                ? 'bg-gray-100 text-gray-800'
                : 'bg-green-100 text-green-800'
          }`}>
            {isFull ? 'Completo' : studentCount === 0 ? 'Vacío' : `${availableSpots} cupos disponibles`}
          </span>
          
          <span className="text-xs text-gray-500">
            Creado {new Date(course.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Indicador de selección */}
      {isSelected && (
        <div className="absolute top-4 right-4">
          <div className="w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};
