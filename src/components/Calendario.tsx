import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Circle } from 'lucide-react';
import { motion } from 'framer-motion';
import { GlucoseReading } from '../types';
import { getDaysInMonth, analyzeGlucoseLevel } from '../utils/helpers';

interface CalendarioProps {
  readings: GlucoseReading[];
}

const Calendario: React.FC<CalendarioProps> = ({ readings }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const days = getDaysInMonth(year, month);

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1));
  };

  const getReadingsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return readings.filter(r => r.date === dateStr);
  };

  const getAverageLevel = (dayReadings: GlucoseReading[]) => {
    if (dayReadings.length === 0) return null;
    const avg = dayReadings.reduce((sum, r) => sum + r.value, 0) / dayReadings.length;
    return analyzeGlucoseLevel(avg).type;
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={prevMonth}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Mês anterior"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        
        <h2 className="text-xl md:text-2xl font-bold text-gray-900">
          {monthNames[month]} {year}
        </h2>

        <button
          onClick={nextMonth}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Próximo mês"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-2">
        {weekDays.map(day => (
          <div key={day} className="text-center text-xs md:text-sm font-medium text-gray-600 py-2">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((day, index) => {
          const isCurrentMonth = day.getMonth() === month;
          const isToday = day.toDateString() === new Date().toDateString();
          const dayReadings = getReadingsForDate(day);
          const level = getAverageLevel(dayReadings);

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.01 }}
              className={`relative aspect-square flex flex-col items-center justify-center rounded-lg transition-all ${
                isCurrentMonth ? 'bg-gray-50 hover:bg-gray-100' : 'bg-transparent'
              } ${isToday ? 'ring-2 ring-primary' : ''}`}
            >
              <span className={`text-sm md:text-base font-medium ${
                isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
              }`}>
                {day.getDate()}
              </span>

              {dayReadings.length > 0 && (
                <div className="flex items-center space-x-1 mt-1">
                  <Circle
                    className={`w-2 h-2 fill-current ${
                      level === 'normal' ? 'text-green-500' :
                      level === 'low' ? 'text-orange-500' :
                      'text-red-500'
                    }`}
                  />
                  <span className="text-xs text-gray-600">{dayReadings.length}</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="mt-6 pt-6 border-t flex items-center justify-center space-x-6 text-sm">
        <div className="flex items-center space-x-2">
          <Circle className="w-3 h-3 fill-current text-green-500" />
          <span className="text-gray-600">Normal</span>
        </div>
        <div className="flex items-center space-x-2">
          <Circle className="w-3 h-3 fill-current text-orange-500" />
          <span className="text-gray-600">Baixa</span>
        </div>
        <div className="flex items-center space-x-2">
          <Circle className="w-3 h-3 fill-current text-red-500" />
          <span className="text-gray-600">Alta</span>
        </div>
      </div>
    </div>
  );
};

export default Calendario;
