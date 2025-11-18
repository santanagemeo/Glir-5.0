import React from 'react';
import { AlertTriangle, CheckCircle, Info, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Alert } from '../types';
import { formatDate, formatTime } from '../utils/helpers';

interface AlertasProps {
  alerts: Alert[];
  onClearAll: () => void;
}

const Alertas: React.FC<AlertasProps> = ({ alerts, onClearAll }) => {
  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'high':
        return <AlertTriangle className="w-6 h-6 text-red-600" />;
      case 'low':
        return <AlertTriangle className="w-6 h-6 text-orange-600" />;
      case 'normal':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      default:
        return <Info className="w-6 h-6 text-blue-600" />;
    }
  };

  const getAlertColor = (type: Alert['type']) => {
    switch (type) {
      case 'high':
        return 'border-red-200 bg-red-50';
      case 'low':
        return 'border-orange-200 bg-orange-50';
      case 'normal':
        return 'border-green-200 bg-green-50';
      default:
        return 'border-blue-200 bg-blue-50';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Alertas e Notificações</h2>
        {alerts.length > 0 && (
          <button
            onClick={onClearAll}
            className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span className="text-sm font-medium">Limpar Tudo</span>
          </button>
        )}
      </div>

      <AnimatePresence>
        {alerts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white rounded-xl shadow-md p-12 text-center"
          >
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Tudo certo!</h3>
            <p className="text-gray-600">Você não tem alertas no momento.</p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert, index) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.05 }}
                className={`border-2 rounded-xl p-4 ${getAlertColor(alert.type)}`}
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-1">
                    {getAlertIcon(alert.type)}
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-900 font-medium mb-1">{alert.message}</p>
                    {alert.reading && (
                      <p className="text-sm text-gray-700 mb-2">
                        Valor registrado: <span className="font-semibold">{alert.reading.value} mg/dL</span>
                      </p>
                    )}
                    <p className="text-xs text-gray-600">
                      {formatDate(alert.timestamp.split('T')[0])} às {formatTime(alert.timestamp.split('T')[1].substring(0, 5))}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Alertas;
