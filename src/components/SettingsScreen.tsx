import React, { useState, useEffect } from 'react';
import { ChevronLeft, User, Phone, Save, Trash2, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { ViewMode, EmergencyContact, Profile } from '../types';
import { supabase } from '../supabase';
import { User as SupabaseUser } from '@supabase/supabase-js';

interface SettingsScreenProps {
  user: SupabaseUser;
  profile: Profile | null;
  onUpdateUser: (name: string) => Promise<void>;
  onLogout: () => void;
  onViewChange: (view: ViewMode) => void;
  onContactUpdate: () => void;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ user, profile, onUpdateUser, onLogout, onViewChange, onContactUpdate }) => {
  const [editableName, setEditableName] = useState(profile?.full_name || '');
  const [showProfileSuccess, setShowProfileSuccess] = useState(false);

  const [contactId, setContactId] = useState<number | undefined>(undefined);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [showContactSuccess, setShowContactSuccess] = useState(false);
  const [contactLoading, setContactLoading] = useState(true);

  useEffect(() => {
    setEditableName(profile?.full_name || '');
  }, [profile]);

  useEffect(() => {
    const fetchContact = async () => {
      setContactLoading(true);
      const { data, error } = await supabase
        .from('emergency_contacts')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching contact:', error);
      } else if (data) {
        setContactId(data.id);
        setContactName(data.name);
        setContactPhone(data.phone);
      }
      setContactLoading(false);
    };
    fetchContact();
  }, [user]);

  const handleSaveProfile = async () => {
    if (editableName.trim()) {
      await onUpdateUser(editableName.trim());
      setShowProfileSuccess(true);
      setTimeout(() => setShowProfileSuccess(false), 2000);
    } else {
      alert('Por favor, insira um nome.');
    }
  };

  const handleSaveContact = async () => {
    if (contactName.trim() && contactPhone.trim()) {
      const contactData = {
        user_id: user.id,
        name: contactName.trim(),
        phone: contactPhone.trim(),
      };

      let error;
      if (contactId) {
        ({ error } = await supabase.from('emergency_contacts').update(contactData).eq('id', contactId));
      } else {
        const { data } = await supabase.from('emergency_contacts').insert(contactData).select().single();
        if(data) setContactId(data.id);
      }

      if (error) {
        alert('Erro ao salvar contato: ' + error.message);
      } else {
        setShowContactSuccess(true);
        onContactUpdate();
        setTimeout(() => setShowContactSuccess(false), 2000);
      }
    } else {
      alert('Por favor, preencha o nome e o telefone do contato.');
    }
  };

  const handleClearContact = async () => {
    if (contactId && window.confirm('Tem certeza que deseja remover o contato de emergência?')) {
      const { error } = await supabase.from('emergency_contacts').delete().eq('id', contactId);
      if (error) {
        alert('Erro ao remover contato: ' + error.message);
      } else {
        setContactId(undefined);
        setContactName('');
        setContactPhone('');
        onContactUpdate();
      }
    }
  };

  return (
    <div className="space-y-6 pb-24 max-w-2xl mx-auto">
      <div className="flex items-center mb-4">
        <button onClick={() => onViewChange('home')} className="p-2 mr-2 rounded-full hover:bg-gray-200">
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
        <h2 className="text-2xl font-bold text-gray-800">Configurações</h2>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
        <h3 className="text-xl font-bold text-gray-900 mb-2">Perfil</h3>
        <p className="text-gray-600 mb-6">Seu nome é usado para personalizar as saudações no aplicativo.</p>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Seu Nome</label>
            <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" /><input type="text" value={editableName} onChange={(e) => setEditableName(e.target.value)} placeholder="Digite seu nome" className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary" /></div>
          </div>
        </div>
        <div className="mt-6"><button onClick={handleSaveProfile} className="w-full flex items-center justify-center bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-md"><Save className="w-5 h-5 mr-2" />Salvar Nome</button></div>
        {showProfileSuccess && <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 text-center text-green-700 font-medium">Nome salvo com sucesso!</motion.div>}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
        <h3 className="text-xl font-bold text-gray-900 mb-2">Contato de Emergência</h3>
        <p className="text-gray-600 mb-6">Este contato receberá uma mensagem SMS com sua localização quando você acionar o botão SOS.</p>
        {contactLoading ? <p>Carregando contato...</p> : <>
          <div className="space-y-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-2">Nome do Contato</label><div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" /><input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Ex: Maria Silva" className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary" /></div></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-2">Telefone (com DDD)</label><div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" /><input type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="Ex: 11999998888" className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary" /></div></div>
          </div>
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button onClick={handleSaveContact} className="w-full flex items-center justify-center bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 px-4 rounded-lg font-semibold hover:from-primary-700 hover:to-primary-800 transition-all shadow-md"><Save className="w-5 h-5 mr-2" />Salvar Contato</button>
            {contactId && <button onClick={handleClearContact} className="w-full sm:w-auto flex items-center justify-center bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-colors"><Trash2 className="w-5 h-5" /></button>}
          </div>
          {showContactSuccess && <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 text-center text-green-700 font-medium">Contato salvo com sucesso!</motion.div>}
        </>}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
        <h3 className="text-xl font-bold text-gray-900 mb-2">Conta</h3>
        <p className="text-gray-600 mb-4">Você está logado como <span className="font-bold">{user.email}</span></p>
        <button onClick={onLogout} className="w-full flex items-center justify-center bg-gray-700 text-white py-3 px-4 rounded-lg font-semibold hover:bg-gray-800 transition-all shadow-md"><LogOut className="w-5 h-5 mr-2" />Sair</button>
      </motion.div>
    </div>
  );
};

export default SettingsScreen;
