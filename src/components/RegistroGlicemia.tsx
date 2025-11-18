import React, { useState } from 'react';
import { Plus, Coffee, Sun, Moon, Utensils, ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { GlucoseReading, ViewMode } from '../types';
import { analyzeGlucoseLevel } from '../utils/helpers';

interface RegistroGlicemiaProps {
  onSave: (reading: GlucoseReading) => void;
  onViewChange: (view: ViewMode) => void;
}

const RegistroGlicemia: React.FC<RegistroGlicemiaProps> = ({ onSave, onViewChange }) => {
  const [value, setValue] = useState('');
  const [period, setPeriod] = useState<GlucoseReading['period']>('jejum');
  const [notes, setNotes] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const periods = [
    { id: 'jejum', label: 'Em Jejum', icon: Sun },
    { id: 'cafe', label: 'Após Café', icon: Coffee },
    { id: 'almoco', label: 'Após Almoço', icon: Utensils },
    { id: 'jantar', label: 'Após Jantar', icon: Utensils },
    { id: 'dormir', label: 'Antes de Dormir', icon: Moon },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const glucoseValue = parseFloat(value);
    if (!glucoseValue || glucoseValue < 20 || glucoseValue > 600) {
      alert('Por favor, insira um valor válido de glicemia (20-600 mg/dL)');
      return;
    }

    const now = new Date();
    const reading: GlucoseReading = {
      id: `reading-${Date.now()}`,
      value: glucoseValue,
      date: now.toISOString().split('T')[0],
      time: now.toTimeString().split(' ')[0].substring(0, 5),
      period,
      notes: notes.trim() || undefined,
    };

    onSave(reading);
    
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      onViewChange('home');
    }, 1500);
  };

  const analysis = value ? analyzeGlucoseLevel(parseFloat(value)) : null;

  return (
    <div className="max-w-2xl mx-auto pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-lg p-6 md:p-8"
      >
        <div className="flex items-center space-x-3 mb-6">
          <button onClick={() => onViewChange('home')} className="p-2 -ml-2 rounded-full hover:bg-gray-200">
            <ChevronLeft className="w-6 h-6 text-gray-700" />
          </button>
          <h2 className="text-2xl font-bold text-gray-900">Registrar Glicemia</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Valor da Glicemia (mg/dL)
            </label>
            <input
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Ex: 95"
              className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
              required
              min="20"
              max="600"
              autoFocus
            />
            {analysis && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-3 p-3 rounded-lg ${
                  analysis.type === 'normal' ? 'bg-green-50 text-green-800' :
                  analysis.type === 'low' ? 'bg-orange-50 text-orange-800' :
                  'bg-red-50 text-red-800'
                }`}
              >
                <p className="text-sm font-medium">{analysis.message}</p>
              </motion.div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Período da Medição
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {periods.map((p) => {
                const Icon = p.icon;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPeriod(p.id as GlucoseReading['period'])}
                    className={`flex flex-col items-center p-4 rounded-lg border-2 transition-all ${
                      period === p.id
                        ? 'border-primary bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Icon className={`w-6 h-6 mb-2 ${period === p.id ? 'text-primary-600' : 'text-gray-400'}`} />
                    <span className={`text-sm font-medium ${period === p.id ? 'text-primary-800' : 'text-gray-600'}`}>
                      {p.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Observações (Opcional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: Após exercício, sintomas, etc."
              rows={3}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white py-4 rounded-lg font-semibold hover:from-primary-700 hover:to-primary-800 transition-all shadow-md hover:shadow-lg"
          >
            Salvar Registro
          </button>
        </form>

        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg"
          >
            <p className="text-green-800 font-medium text-center">✓ Registro salvo com sucesso! Redirecionando...</p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default RegistroGlicemia;
