import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export const Header: React.FC = () => {
  const location = useLocation();
  
  const isActive = (path: string) => {
    if (path === '/course') {
      return location.pathname === '/course' || location.pathname.startsWith('/course/');
    }
    return location.pathname === path;
  };

  return (
    <header className="bg-white/80 backdrop-blur-md shadow-lg border-b border-white/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo y título */}
          <Link to="/course" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
            <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-lg">
              <span className="text-white font-bold text-xl">E</span>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">Evalua</h1>
              <p className="text-xs text-gray-500 font-medium">Sistema de Gestión de Cursos</p>
            </div>
          </Link>

          {/* Navegación */}
          <nav className="hidden md:flex space-x-1">
            <Link 
              to="/course" 
              className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                isActive('/course') 
                  ? 'text-blue-600 font-semibold bg-blue-50 border-b-2 border-blue-600' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              Cursos
            </Link>
            <Link 
              to="/students" 
              className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                isActive('/students') 
                  ? 'text-blue-600 font-semibold bg-blue-50 border-b-2 border-blue-600' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              Estudiantes
            </Link>
          </nav>

          {/* User menu */}
          <div className="flex items-center space-x-4">
            <div className="hidden sm:block">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-gray-400 to-gray-500 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-sm font-semibold text-white">U</span>
                </div>
                <div>
                  <span className="text-sm font-semibold text-gray-900">Usuario</span>
                  <p className="text-xs text-gray-500">Administrador</p>
                </div>
              </div>
            </div>
            
            {/* Mobile menu button */}
            <button className="md:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
