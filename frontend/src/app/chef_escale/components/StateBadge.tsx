import React from 'react';
import styles from './NaviresQuai.module.css';

interface StateBadgeProps {
  etat: string;
}

export default function StateBadge({ etat }: StateBadgeProps) {
  const getBadgeClass = (etat: string) => {
    switch (etat.toUpperCase()) {
      case 'A QUAI':
        return styles['state-badge'] + ' ' + styles['a-quai'];
      case 'EN RADE':
        return styles['state-badge'] + ' ' + styles['en-rade'];
      case 'PRÉVU':
        return styles['state-badge'] + ' ' + styles['prevu'];
      case 'APPAREILLAGE':
        return styles['state-badge'] + ' ' + styles['appareillage'];
      default:
        return styles['state-badge'] + ' ' + styles['prevu'];
    }
  };

  const getBadgeText = (etat: string) => {
    switch (etat.toUpperCase()) {
      case 'A QUAI':
        return 'A QUAI';
      case 'EN RADE':
        return 'EN RADE';
      case 'PRÉVU':
        return 'PRÉVU';
      case 'APPAREILLAGE':
        return 'APPAREILLAGE';
      default:
        return etat.toUpperCase();
    }
  };

  return (
    <span className={getBadgeClass(etat)}>
      {getBadgeText(etat)}
    </span>
  );
}
