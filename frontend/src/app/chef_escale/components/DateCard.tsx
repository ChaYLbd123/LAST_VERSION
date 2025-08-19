import React from 'react';
import { Calendar, Clock, Ship } from 'lucide-react';
import styles from '../chef-escale-enhanced.module.css';

interface DateCardProps {
  date: string;
  label: string;
  icon?: 'calendar' | 'clock' | 'ship';
  className?: string;
}

export const DateCard: React.FC<DateCardProps> = ({ 
  date, 
  label, 
  icon = 'calendar',
  className = '' 
}) => {
  const getIcon = () => {
    switch (icon) {
      case 'clock':
        return <Clock size={16} />;
      case 'ship':
        return <Ship size={16} />;
      default:
        return <Calendar size={16} />;
    }
  };

  return (
    <div className={`${styles['date-card']} ${className}`}>
      <span className={styles['date-icon']}>
        {getIcon()}
      </span>
      <div>
        <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: '600' }}>
          {label}
        </div>
        <div style={{ fontSize: '0.875rem', fontWeight: '500' }}>
          {date}
        </div>
      </div>
    </div>
  );
};
