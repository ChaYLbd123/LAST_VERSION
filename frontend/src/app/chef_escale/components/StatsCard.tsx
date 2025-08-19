'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';
import styles from '../chef-escale-enhanced.module.css';

interface StatsCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  color: 'primary' | 'success' | 'warning' | 'info';
  trend?: {
    value: number;
    isPositive: boolean;
    label: string;
  };
  className?: string;
}

export default function StatsCard({ 
  title, 
  value, 
  description, 
  icon: Icon, 
  color, 
  trend, 
  className = '' 
}: StatsCardProps) {
  const getColorClass = () => {
    switch (color) {
      case 'primary':
        return styles['stat-card-primary'];
      case 'success':
        return styles['stat-card-success'];
      case 'warning':
        return styles['stat-card-warning'];
      case 'info':
        return styles['stat-card-primary'];
      default:
        return styles['stat-card-primary'];
    }
  };

  return (
    <div className={`${styles['stat-card']} ${getColorClass()} ${className}`}>
      <div className={styles['stat-icon']}>
        <Icon size={24} />
      </div>
      
      <div className={styles['stat-content']}>
        <div className={styles['stat-value']}>{value}</div>
        <div className={styles['stat-label']}>{description}</div>
        <div className="text-xs text-gray-500 mt-1">{title}</div>
      </div>
      
      {trend && (
        <div className={styles['stat-trend']}>
          <span className={`text-sm font-medium ${
            trend.isPositive ? 'text-green-600' : 'text-red-600'
          }`}>
            {trend.isPositive ? '↑' : '↓'} {trend.value}%
          </span>
        </div>
      )}
    </div>
  );
}
