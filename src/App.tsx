import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from './supabase';

import Header from './components/Header';
import BottomNavigation from './components/BottomNavigation';
import HomeScreen from './components/HomeScreen';
import RegistroGlicemia from './components/RegistroGlicemia';
import Historico from './components/Historico';
import Alertas from './components/Alertas';
import SettingsScreen from './components/SettingsScreen';
import ContactsScreen from './components/ContactsScreen';
import AuthScreen from './components/AuthScreen';
import LoadingSpinner from './components/LoadingSpinner';

import { GlucoseReading, Alert, ViewMode, Profile, EmergencyContact } from './types';
import { storage } from './utils/storage';
import { getGreeting, analyzeGlucoseLevel } from './utils/helpers';

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [emergencyContact, setEmergencyContact] = useState<EmergencyContact | null>(null);
  const [loading, setLoading] = useState(true);

  const [activeView, setActiveView] = useState<ViewMode>('home');
  const [readings, setReadings] = useState<GlucoseReading[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchEmergencyContact();
    }
    const storedReadings = storage.getReadings();
    const storedAlerts = storage.getAlerts();
    setReadings(storedReadings);
    setAlerts(storedAlerts);
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    try {
      const { data, error, status } = await supabase
        .from('profiles')
        .select(`full_name`)
        .eq('id', user.id)
        .single();
      if (error && status !== 406) throw error;
      if (data) setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchEmergencyContact = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('emergency_contacts')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      if (error) throw error;
      setEmergencyContact(data);
    } catch (error) {
      console.error('Error fetching emergency contact:', error);
    }
  };

  const handleUpdateUser = async (newName: string) => {
    if (!user) return;
    try {
      // The `updated_at` column is now handled automatically by a database trigger.
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: newName })
        .eq('id', user.id);
      if (error) throw error;
      setProfile({ full_name: newName });
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Não foi possível atualizar o perfil.');
    }
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) console.error('Error logging out:', error);
    setActiveView('home');
  };

  const handleSaveReading = (reading: GlucoseReading) => {
    const newReadings = [...readings, reading].sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateA.getTime() - dateB.getTime();
    });
    storage.saveAllReadings(newReadings);
    setReadings(newReadings);

    const analysis = analyzeGlucoseLevel(reading.value);
    if (analysis.type !== 'normal') {
      const alert: Alert = {
        id: `alert-${Date.now()}`,
        type: analysis.type,
        message: analysis.message,
        timestamp: new Date().toISOString(),
        reading,
      };
      storage.saveAlert(alert);
      setAlerts([alert, ...alerts]);
    }
  };

  const handleDeleteReading = (id: string) => {
    const newReadings = readings.filter(r => r.id !== id);
    storage.saveAllReadings(newReadings);
    setReadings(newReadings);
  };

  const handleClearAlerts = () => {
    storage.clearAlerts();
    setAlerts([]);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!session || !user) {
    return <AuthScreen />;
  }

  const renderContent = () => {
    switch (activeView) {
      case 'home':
        return <HomeScreen readings={readings} onViewChange={setActiveView} userName={profile?.full_name || ''} greeting={getGreeting()} emergencyContact={emergencyContact} />;
      case 'registro':
        return <RegistroGlicemia onSave={handleSaveReading} onViewChange={setActiveView} />;
      case 'historico':
        return <Historico readings={readings} onDelete={handleDeleteReading} onViewChange={setActiveView} />;
      case 'alertas':
        return <Alertas alerts={alerts} onClearAll={handleClearAlerts} />;
      case 'settings':
        return <SettingsScreen user={user} profile={profile} onUpdateUser={handleUpdateUser} onLogout={handleLogout} onViewChange={setActiveView} onContactUpdate={fetchEmergencyContact} />;
      case 'contacts':
        return <ContactsScreen onViewChange={setActiveView} />;
      default:
        return <HomeScreen readings={readings} onViewChange={setActiveView} userName={profile?.full_name || ''} greeting={getGreeting()} emergencyContact={emergencyContact} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {renderContent()}
      </main>
      <BottomNavigation 
        activeView={activeView} 
        onViewChange={setActiveView} 
        unreadAlerts={alerts.length} 
      />
    </div>
  );
}

export default App;
