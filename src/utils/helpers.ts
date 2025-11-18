import { GlucoseReading, Alert } from '../types';

export const getGreeting = (): string => {
  const hour = new Date().getHours();
  
  if (hour >= 5 && hour < 12) {
    return 'Bom dia';
  } else if (hour >= 12 && hour < 18) {
    return 'Boa tarde';
  } else {
    return 'Boa noite';
  }
};

export const getMotivationalMessage = (readings: GlucoseReading[]): string => {
  if (readings.length === 0) {
    return 'Comece registrando sua primeira medição de glicemia!';
  }

  const recentReadings = readings.slice(-7);
  const avgGlucose = recentReadings.reduce((sum, r) => sum + r.value, 0) / recentReadings.length;

  if (avgGlucose >= 70 && avgGlucose <= 140) {
    return 'Parabéns! Sua glicemia está controlada! Continue assim! 🎉';
  } else if (avgGlucose < 70) {
    return 'Atenção aos níveis baixos. Consulte seu médico se necessário. 💙';
  } else if (avgGlucose > 200) {
    return 'Níveis elevados detectados. É importante consultar seu médico. 💜';
  } else {
    return 'Continue monitorando regularmente sua glicemia. Você está no caminho certo! 💪';
  }
};

export const analyzeGlucoseLevel = (value: number): { type: 'high' | 'low' | 'normal'; message: string } => {
  if (value < 70) {
    return {
      type: 'low',
      message: 'Glicemia baixa (Hipoglicemia). Considere consumir algo doce e consultar seu médico.',
    };
  } else if (value >= 70 && value <= 140) {
    return {
      type: 'normal',
      message: 'Glicemia em níveis normais. Continue assim!',
    };
  } else if (value > 140 && value <= 200) {
    return {
      type: 'high',
      message: 'Glicemia elevada. Monitore e siga as orientações médicas.',
    };
  } else {
    return {
      type: 'high',
      message: 'Glicemia muito alta (Hiperglicemia). Procure orientação médica.',
    };
  }
};

export const getPeriodLabel = (period: string): string => {
  const labels: Record<string, string> = {
    jejum: 'Em Jejum',
    cafe: 'Após Café',
    almoco: 'Após Almoço',
    jantar: 'Após Jantar',
    dormir: 'Antes de Dormir',
  };
  return labels[period] || period;
};

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('pt-BR');
};

export const formatTime = (timeStr: string): string => {
  return timeStr;
};

export const getDaysInMonth = (year: number, month: number): Date[] => {
    const days: Date[] = [];
    const firstDateOfMonth = new Date(year, month, 1);
    const lastDateOfMonth = new Date(year, month + 1, 0);

    const firstDayOfWeek = firstDateOfMonth.getDay();
    const lastDate = lastDateOfMonth.getDate();

    // Add padding days from the previous month
    for (let i = firstDayOfWeek; i > 0; i--) {
        days.push(new Date(year, month, 1 - i));
    }

    // Add days of the current month
    for (let i = 1; i <= lastDate; i++) {
        days.push(new Date(year, month, i));
    }

    const lastDayOfWeek = lastDateOfMonth.getDay();
    
    // Add padding days for the next month
    if (lastDayOfWeek < 6) { // if not Saturday
        const remainingDays = 6 - lastDayOfWeek;
        for (let i = 1; i <= remainingDays; i++) {
            days.push(new Date(year, month + 1, i));
        }
    }
    
    return days;
};
