import React from 'react';
import { ViewMode } from '../types';

interface ContactsScreenProps {
  onViewChange: (view: ViewMode) => void;
}

const ContactsScreen: React.FC<ContactsScreenProps> = ({ onViewChange }) => {
  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Contatos de Emergência</h2>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <p className="text-gray-600">A funcionalidade para adicionar múltiplos contatos de emergência está em desenvolvimento.</p>
        <p className="text-gray-600 mt-2">
          Por enquanto, você pode adicionar seu contato principal na tela de {' '}
          <button onClick={() => onViewChange('settings')} className="text-primary font-bold hover:underline">
            Configurações
          </button>.
        </p>
      </div>
    </div>
  );
};

export default ContactsScreen;
