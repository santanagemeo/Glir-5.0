import React from 'react';
import { Home, History, Bell, HeartHandshake, Info } from 'lucide-react';
import { ViewMode } from '../types';

interface BottomNavigationProps {
  activeView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  unreadAlerts: number;
}

const BottomNavigation: React.FC<BottomNavigationProps> = ({ activeView, onViewChange, unreadAlerts }) => {
  const navItems = [
    { id: 'home' as ViewMode, label: 'Início', icon: Home },
    { id: 'historico' as ViewMode, label: 'Histórico', icon: History },
    { id: 'info', label: 'Info', icon: Info, url: 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/d/diabetes' },
    { id: 'alertas' as ViewMode, label: 'Alertas', icon: Bell, badge: unreadAlerts },
    { id: 'contacts' as ViewMode, label: 'Contatos', icon: HeartHandshake },
  ];

  const mainViews: ViewMode[] = ['home', 'historico', 'alertas', 'contacts'];
  if (!mainViews.includes(activeView)) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-gray-200 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-around h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = 'url' in item ? false : activeView === item.id;

            const handleClick = () => {
              if ('url' in item && item.url) {
                window.open(item.url, '_blank', 'noopener,noreferrer');
              } else {
                onViewChange(item.id as ViewMode);
              }
            };

            return (
              <button
                key={item.id}
                onClick={handleClick}
                className={`relative flex flex-col items-center justify-center w-full transition-colors ${
                  isActive ? 'text-primary-600' : 'text-gray-500 hover:text-primary-600'
                }`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs font-medium mt-1">{item.label}</span>
                {'badge' in item && item.badge > 0 && (
                  <span className="absolute top-1 right-[20%] bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default BottomNavigation;
