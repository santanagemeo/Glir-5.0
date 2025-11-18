import React, { useState, useMemo } from 'react';
import { Trash2, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlucoseReading, ViewMode } from '../types';
import { getPeriodLabel, formatDate, formatTime, analyzeGlucoseLevel, getDaysInMonth } from '../utils/helpers';

interface HistoricoProps {
  readings: GlucoseReading[];
  onDelete: (id: string) => void;
  onViewChange: (view: ViewMode) => void;
}

const Historico: React.FC<HistoricoProps> = ({ readings, onDelete, onViewChange }) => {
  const [viewDate, setViewDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const monthDays = useMemo(() => getDaysInMonth(viewDate.getFullYear(), viewDate.getMonth()), [viewDate]);
  
  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  const handlePrevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
  };

  const filteredReadings = readings
    .filter(r => r.date === selectedDate.toISOString().split('T')[0])
    .sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateB.getTime() - dateA.getTime();
    });

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este registro?')) {
      onDelete(id);
    }
  };
  
  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  };

  return (
    <div className="space-y-6 pb-24 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800">Seu Histórico de Glicose</h2>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-sm p-4 sm:p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <button onClick={handlePrevMonth} className="p-2 hover:bg-gray-100 rounded-full transition-colors" aria-label="Mês anterior">
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h3 className="text-lg font-semibold text-gray-800 capitalize text-center">
            {monthNames[viewDate.getMonth()]} de {viewDate.getFullYear()}
          </h3>
          <button onClick={handleNextMonth} className="p-2 hover:bg-gray-100 rounded-full transition-colors" aria-label="Próximo mês">
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-gray-500 mb-2">
          {weekDays.map(day => <div key={day}>{day}</div>)}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {monthDays.map((day, index) => {
            const isCurrentMonth = day.getMonth() === viewDate.getMonth();
            const isSelected = isSameDay(day, selectedDate);

            return (
              <button
                key={index}
                onClick={() => handleSelectDate(day)}
                className={`relative w-full aspect-square flex items-center justify-center rounded-full text-sm transition-all
                  ${isCurrentMonth ? 'text-gray-700' : 'text-gray-300'}
                  ${isSelected ? 'bg-primary text-white font-bold shadow' : 'hover:bg-gray-100'}
                `}
              >
                {day.getDate()}
              </button>
            );
          })}
        </div>
      </motion.div>

      <div>
        <h3 className="text-xl font-bold text-gray-800 mb-4">
          Registros de {selectedDate.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}
        </h3>
        <AnimatePresence mode="wait">
          {filteredReadings.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white rounded-xl shadow-sm p-8 text-center"
            >
              <div 
                onClick={() => onViewChange('registro')}
                className="flex flex-col items-center cursor-pointer group"
              >
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-primary text-white rounded-full w-20 h-20 flex items-center justify-center mb-4"
                >
                  <AlertTriangle className="w-10 h-10" />
                </motion.div>
                <p className="text-gray-600 font-semibold">Nenhum registro encontrado para este dia.</p>
                <p className="text-primary mt-1 font-medium group-hover:underline">Que tal adicionar um agora?</p>
              </div>
            </motion.div>
          ) : (
            <motion.div key="list" className="space-y-3">
              {filteredReadings.map((reading, index) => {
                const analysis = analyzeGlucoseLevel(reading.value);
                return (
                  <motion.div
                    key={reading.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20, transition: { duration: 0.1 } }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-200"
                  >
                    <div className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                              analysis.type === 'normal' ? 'bg-green-100 text-green-800' :
                              analysis.type === 'low' ? 'bg-orange-100 text-orange-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {reading.value} mg/dL
                            </div>
                            <span className="text-sm text-gray-600">{getPeriodLabel(reading.period)}</span>
                          </div>
                          
                          <div className="flex items-center space-x-2 text-sm text-gray-500">
                            <span>{formatDate(reading.date)}</span>
                            <span>•</span>
                            <span>{formatTime(reading.time)}</span>
                          </div>

                          {reading.notes && (
                            <p className="mt-2 text-sm text-gray-700 bg-gray-50 p-2 rounded">
                              {reading.notes}
                            </p>
                          )}
                        </div>

                        <button
                          onClick={() => handleDelete(reading.id)}
                          className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          aria-label="Excluir"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    <div className={`h-1 ${
                      analysis.type === 'normal' ? 'bg-green-500' :
                      analysis.type === 'low' ? 'bg-orange-500' :
                      'bg-red-500'
                    }`} />
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Historico;
