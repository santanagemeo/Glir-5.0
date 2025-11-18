import React from 'react';
import { motion } from 'framer-motion';
import { GlucoseReading } from '../types';
import { analyzeGlucoseLevel, formatDate, formatTime } from '../utils/helpers';

interface LastReadingCardProps {
  latestReading?: GlucoseReading;
}

const LastReadingCard: React.FC<LastReadingCardProps> = ({ latestReading }) => {
  const analysis = latestReading ? analyzeGlucoseLevel(latestReading.value) : null;

  const levelText = {
    high: 'Alta',
    low: 'Baixa',
    normal: 'Normal',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gradient-to-br from-primary-600 to-primary-700 text-white rounded-2xl p-6 shadow-lg"
    >
      <h3 className="text-lg font-semibold text-primary-100 mb-2">Último Registro</h3>
      {latestReading && analysis ? (
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-4xl font-bold">{latestReading.value} <span className="text-2xl font-normal">mg/dL</span></p>
            <p className={`mt-1 text-sm font-medium px-2 py-0.5 rounded-full inline-block ${analysis.type === 'normal' ? 'bg-white/20' : 'bg-yellow-300/80 text-yellow-900'}`}>
              Nível {levelText[analysis.type]}
            </p>
          </div>
          <div className="text-right text-sm text-primary-100">
            <p>{formatDate(latestReading.date)}</p>
            <p>{formatTime(latestReading.time)}</p>
          </div>
        </div>
      ) : (
        <p className="text-xl font-bold">Vamos começar? Faça seu primeiro registro.</p>
      )}
    </motion.div>
  );
};

export default LastReadingCard;
