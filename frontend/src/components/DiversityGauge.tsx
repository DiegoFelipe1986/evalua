import React, { useState, useMemo } from 'react';
import { DiversityStats } from '../services/api';

interface DiversityGaugeProps {
  stats: DiversityStats;
  size?: 'sm' | 'md' | 'lg';
  showTooltip?: boolean;
}

export const DiversityGauge: React.FC<DiversityGaugeProps> = ({ 
  stats, 
  size = 'md',
  showTooltip = true 
}) => {
  const [showDetails, setShowDetails] = useState(false);

  const sizeClasses = useMemo(() => ({
    sm: 'w-16 h-8',
    md: 'w-24 h-12',
    lg: 'w-32 h-16'
  }), []);

  const textSizeClasses = useMemo(() => ({
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  }), []);

  // Memoizar cálculos costosos del gauge
  const gaugeCalculations = useMemo(() => {
    const percentage = stats.diversityIndex;
    const circumference = 2 * Math.PI * 40; // Radio de 40px
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    // Determinar el color basado en el porcentaje
    const getGaugeColor = (percentage: number) => {
      if (percentage < 50) return '#dc2626'; // Red más intenso
      if (percentage < 75) return '#f59e0b'; // Yellow
      return '#22c55e'; // Green
    };

    const gaugeColor = getGaugeColor(percentage);

    return {
      percentage,
      circumference,
      strokeDasharray,
      strokeDashoffset,
      gaugeColor
    };
  }, [stats.diversityIndex]);

  const { percentage, strokeDasharray, strokeDashoffset, gaugeColor } = gaugeCalculations;

  return (
    <div className="relative inline-block">
      <div 
        className={`${sizeClasses[size]} relative cursor-pointer`}
        onMouseEnter={() => showTooltip && setShowDetails(true)}
        onMouseLeave={() => showTooltip && setShowDetails(false)}
      >
        {/* SVG Gauge */}
        <svg 
          width={size === 'sm' ? 64 : size === 'md' ? 96 : 128} 
          height={size === 'sm' ? 32 : size === 'md' ? 48 : 64} 
          className="transform -rotate-90"
          viewBox="0 0 100 50"
        >
          {/* Fondo del gauge */}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="8"
            strokeLinecap="round"
          />
          
          {/* Progreso del gauge */}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke={gaugeColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Texto del porcentaje */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`${textSizeClasses[size]} font-bold text-gray-700`}>
            {Math.round(percentage)}%
          </span>
        </div>
      </div>

      {/* Tooltip con detalles */}
      {showTooltip && showDetails && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg z-50 whitespace-nowrap">
          <div className="text-center">
            <div className="font-semibold mb-1">Índice de Diversidad</div>
            <div className="text-xs space-y-1">
              <div>Total estudiantes: {stats.totalStudents}</div>
              <div>Dominios únicos: {stats.uniqueDomains}</div>
              <div>Diversidad: {percentage.toFixed(1)}%</div>
            </div>
          </div>
          {/* Flecha del tooltip */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
        </div>
      )}

      {/* Indicador de color */}
      <div className="flex items-center justify-center mt-6 space-x-3">
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 rounded-full bg-red-500"></div>
          <span className="text-xs text-gray-500">Baja</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
          <span className="text-xs text-gray-500">Media</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span className="text-xs text-gray-500">Alta</span>
        </div>
      </div>
    </div>
  );
};
