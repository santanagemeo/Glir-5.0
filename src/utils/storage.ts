import { GlucoseReading, Alert } from '../types';

const STORAGE_KEYS = {
  READINGS: 'glirsus_readings',
  ALERTS: 'glirsus_alerts',
};

export const storage = {
  getReadings: (): GlucoseReading[] => {
    const data = localStorage.getItem(STORAGE_KEYS.READINGS);
    return data ? JSON.parse(data) : [];
  },

  saveReading: (reading: GlucoseReading): void => {
    const readings = storage.getReadings();
    readings.push(reading);
    localStorage.setItem(STORAGE_KEYS.READINGS, JSON.stringify(readings));
  },
  
  saveAllReadings: (readings: GlucoseReading[]): void => {
    localStorage.setItem(STORAGE_KEYS.READINGS, JSON.stringify(readings));
  },

  deleteReading: (id: string): void => {
    const readings = storage.getReadings().filter(r => r.id !== id);
    localStorage.setItem(STORAGE_KEYS.READINGS, JSON.stringify(readings));
  },

  getAlerts: (): Alert[] => {
    const data = localStorage.getItem(STORAGE_KEYS.ALERTS);
    return data ? JSON.parse(data) : [];
  },

  saveAlert: (alert: Alert): void => {
    const alerts = storage.getAlerts();
    alerts.unshift(alert);
    const recentAlerts = alerts.slice(0, 50);
    localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(recentAlerts));
  },

  clearAlerts: (): void => {
    localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify([]));
  },
};
