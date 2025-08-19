import React from 'react';
import { Ship, Anchor, Clock } from 'lucide-react';
import styles from '../chef-escale-enhanced.module.css';

interface StatsProps {
  total: number;
  enQuai: number;
  derniereMiseAJour: string;
}

export const StatsCards: React.FC<StatsProps> = ({ total, enQuai, derniereMiseAJour }) => {
  return (
    <div className={styles['stats-container']}>
      <div className={styles['stats-main-cards']}>
        <div className={`${styles['stat-card']} ${styles['stat-card-primary']}`}>
          <div className={styles['stat-icon']}>
            <Ship size={24} />
          </div>
          <div className={styles['stat-content']}>
            <div className={styles['stat-value']}>{total}</div>
            <div className={styles['stat-label']}>Total Navires</div>
          </div>
        </div>
        
        <div className={`${styles['stat-card']} ${styles['stat-card-success']}`}>
          <div className={styles['stat-icon']}>
            <Anchor size={24} />
          </div>
          <div className={styles['stat-content']}>
            <div className={styles['stat-value']}>{enQuai}</div>
            <div className={styles['stat-label']}>À Quai</div>
          </div>
        </div>
        
        <div className={`${styles['stat-card']} ${styles['stat-card-warning']}`}>
          <div className={styles['stat-icon']}>
            <Clock size={24} />
          </div>
          <div className={styles['stat-content']}>
            <div className={styles['stat-value']}>-</div>
            <div className={styles['stat-label']}>En Rade</div>
          </div>
        </div>
      </div>
      
      <div className={styles['stats-footer']}>
        <div className={styles['last-update']}>
          <Clock size={16} />
          Dernière mise à jour : {derniereMiseAJour}
        </div>
      </div>
    </div>
  );
};
