export interface GlucoseReading {
  id: string;
  value: number;
  date: string;
  time: string;
  period: 'jejum' | 'cafe' | 'almoco' | 'jantar' | 'dormir';
  notes?: string;
}

export interface Alert {
  id:string;
  type: 'high' | 'low' | 'normal';
  message: string;
  timestamp: string;
  reading?: GlucoseReading;
}

export interface EmergencyContact {
  id?: number;
  user_id?: string;
  name: string;
  phone: string;
}

export interface Profile {
  full_name: string | null;
}

export type ViewMode = 'home' | 'registro' | 'historico' | 'alertas' | 'settings' | 'contacts';
