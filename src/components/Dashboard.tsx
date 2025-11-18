import React from 'react';
import { TrendingUp, TrendingDown, Activity, Calendar as CalendarIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import ReactECharts from 'echarts-for-react';
import { GlucoseReading } from '../types';
import { getMotivationalMessage, formatDate } from '../utils/helpers';

interface DashboardProps {
  readings: GlucoseReading[];
}

const Dashboard: React.FC<DashboardProps> = ({ readings }) => {
  const recentReadings = readings.slice(-7);
  const latestReading = readings[readings.length - 1];
  
  const avgGlucose = recentReadings.length > 0
    ? (recentReadings.reduce((sum, r) => sum + r.value, 0) / recentReadings.length).toFixed(0)
    : '0';

  const minGlucose = recentReadings.length > 0
    ? Math.min(...recentReadings.map(r => r.value))
    : 0;

  const maxGlucose = recentReadings.length > 0
    ? Math.max(...recentReadings.map(r => r.value))
    : 0;

  const chartOption = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c} mg/dL'
    },
    xAxis: {
      type: 'category',
      data: recentReadings.map(r => formatDate(r.date)),
      axisLabel: {
        rotate: 45,
        fontSize: 10
      }
    },
    yAxis: {
      type: 'value',
      name: 'mg/dL',
      min: 50,
      max: 250
    },
    series: [{
      data: recentReadings.map(r => r.value),
      type: 'line',
      smooth: true,
      itemStyle: {
        color: '#F96870'
      },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [{
            offset: 0,
            color: 'rgba(249, 104, 112, 0.3)'
          }, {
            offset: 1,
            color: 'rgba(249, 104, 112, 0.05)'
          }]
        }
      },
      markLine: {
        silent: true,
        lineStyle: {
          color: '#22c55e'
        },
        data: [
          { yAxis: 70, label: { formatter: 'Normal Min' } },
          { yAxis: 140, label: { formatter: 'Normal Max' } }
        ]
      }
    }],
    grid: {
      left: '10%',
      right: '5%',
      bottom: '20%',
      top: '10%'
    }
  };

  const stats = [
    {
      label: 'Última Leitura',
      value: latestReading ? `${latestReading.value}` : '--',
      unit: 'mg/dL',
      icon: Activity,
      color: 'primary',
      subtext: latestReading ? formatDate(latestReading.date) : 'Nenhum registro'
    },
    {
      label: 'Média (7 dias)',
      value: avgGlucose,
      unit: 'mg/dL',
      icon: TrendingUp,
      color: 'green',
      subtext: `${recentReadings.length} medições`
    },
    {
      label: 'Mínima',
      value: minGlucose || '--',
      unit: 'mg/dL',
      icon: TrendingDown,
      color: 'orange',
      subtext: 'Últimos 7 dias'
    },
    {
      label: 'Máxima',
      value: maxGlucose || '--',
      unit: 'mg/dL',
      icon: TrendingUp,
      color: 'red',
      subtext: 'Últimos 7 dias'
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 text-white shadow-lg"
      >
        <h2 className="text-2xl font-bold mb-2">Visão Geral</h2>
        <p className="text-primary-100">{getMotivationalMessage(readings)}</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const colorClasses = {
            primary: 'from-primary-500 to-primary-600',
            green: 'from-green-500 to-green-600',
            orange: 'from-orange-500 to-orange-600',
            red: 'from-red-500 to-red-600',
          };

          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`bg-gradient-to-br ${colorClasses[stat.color as keyof typeof colorClasses]} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
              <div className="flex items-baseline space-x-2">
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.unit}</p>
              </div>
              <p className="text-xs text-gray-500 mt-1">{stat.subtext}</p>
            </motion.div>
          );
        })}
      </div>

      {recentReadings.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl shadow-md p-6"
        >
          <h3 className="text-xl font-bold text-gray-900 mb-4">Evolução (Últimos 7 dias)</h3>
          <ReactECharts option={chartOption} style={{ height: '300px' }} />
        </motion.div>
      )}

      {readings.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-md p-12 text-center"
        >
          <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Nenhum registro ainda</h3>
          <p className="text-gray-600">Comece a registrar suas medições de glicemia para visualizar dados aqui.</p>
        </motion.div>
      )}
    </div>
  );
};

export default Dashboard;
