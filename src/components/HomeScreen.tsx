import React from 'react';
import { Plus, History, Bell, Settings, ChevronRight, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { ViewMode, GlucoseReading, EmergencyContact } from '../types';
import LastReadingCard from './LastReadingCard';
import { supabase } from '../supabase';

interface HomeScreenProps {
  userName: string;
  greeting: string;
  readings: GlucoseReading[];
  onViewChange: (view: ViewMode) => void;
  emergencyContact: EmergencyContact | null;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ userName, greeting, readings, onViewChange, emergencyContact }) => {
  const latestReading = readings.length > 0 ? readings[readings.length - 1] : undefined;

  const actionItems = [
    { view: 'registro' as ViewMode, label: 'Registrar Glicose', icon: Plus },
    { view: 'historico' as ViewMode, label: 'Ver Histórico', icon: History },
    { view: 'alertas' as ViewMode, label: 'Ver Alertas', icon: Bell },
    { view: 'settings' as ViewMode, label: 'Configurações', icon: Settings },
  ];

  const handleSOSClick = () => {
    if (!emergencyContact || !emergencyContact.phone) {
      alert('Nenhum contato de emergência configurado. Por favor, adicione um contato na tela de "Configurações".');
      onViewChange('settings');
      return;
    }

    if (!navigator.geolocation) {
      alert('Geolocalização não é suportada pelo seu navegador.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const mapUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
        const message = `SOS! ${userName ? userName + ' está' : 'Estou'} precisando de ajuda. Minha localização aproximada é: ${mapUrl}`;
        const smsUrl = `sms:${emergencyContact.phone}?body=${encodeURIComponent(message)}`;
        window.location.href = smsUrl;
      },
      (error) => {
        let errorMessage = 'Não foi possível obter sua localização. ';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage += 'Você negou a permissão de localização.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += 'As informações de localização não estão disponíveis.';
            break;
          case error.TIMEOUT:
            errorMessage += 'A solicitação de localização expirou.';
            break;
          default:
            errorMessage += 'Ocorreu um erro desconhecido.';
            break;
        }
        alert(errorMessage);
      }
    );
  };

  return (
    <div className="space-y-6 pb-24">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-3xl font-bold text-gray-800">{greeting}{userName ? `, ${userName}` : ''}!</h2>
        <p className="text-gray-600 mt-1">Lembre-se de registrar sua glicose. Cuidar de você é o mais importante.</p>
      </motion.div>

      <LastReadingCard latestReading={latestReading} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {actionItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.view}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              onClick={() => onViewChange(item.view)}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-all flex items-center text-left"
            >
              <div className="bg-red-100 p-3 rounded-full">
                <Icon className="w-6 h-6 text-primary-600" />
              </div>
              <div className="ml-4 flex-grow">
                <p className="font-semibold text-gray-800">{item.label}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </motion.button>
          );
        })}
      </div>
      
      <div className="flex justify-center pt-4">
         <motion.button
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, type: 'spring' }}
            onClick={handleSOSClick}
            className="bg-primary-600 text-white rounded-full w-20 h-20 flex flex-col items-center justify-center shadow-lg hover:bg-primary-700 transition-colors"
            aria-label="Botão de Emergência SOS"
          >
            <AlertTriangle className="w-8 h-8" />
            <span className="text-xs font-bold mt-1">SOS</span>
        </motion.button>
      </div>
    </div>
  );
};

export default HomeScreen;
