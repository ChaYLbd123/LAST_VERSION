import React from 'react';
import styles from '../chef-escale-enhanced.module.css';

export const NavireCardSkeleton: React.FC = () => {
  return (
    <div className={styles['navire-card-skeleton']}>
      <div className={styles['skeleton-header']}>
        <div className={styles['skeleton-title-section']}>
          <div className={`${styles['skeleton']} ${styles['skeleton-text']} ${styles['skeleton-text-long']}`}></div>
          <div className={`${styles['skeleton']} ${styles['skeleton-text']} ${styles['skeleton-text-medium']}`}></div>
        </div>
        <div className={`${styles['skeleton']} ${styles['skeleton-badge']}`}></div>
      </div>
      
      <div className={styles['skeleton-info-grid']}>
        <div className={styles['skeleton-info-group']}>
          <div className={`${styles['skeleton']} ${styles['skeleton-text']} ${styles['skeleton-text-short']}`}></div>
          <div className={`${styles['skeleton']} ${styles['skeleton-text']} ${styles['skeleton-text-medium']}`}></div>
        </div>
        <div className={styles['skeleton-info-group']}>
          <div className={`${styles['skeleton']} ${styles['skeleton-text']} ${styles['skeleton-text-short']}`}></div>
          <div className={`${styles['skeleton']} ${styles['skeleton-text']} ${styles['skeleton-text-medium']}`}></div>
        </div>
      </div>
      
      <div className={styles['skeleton-dates']}>
        <div className={styles['skeleton-date-card']}>
          <div className={`${styles['skeleton']} ${styles['skeleton-icon']}`}></div>
          <div className={styles['skeleton-date-content']}>
            <div className={`${styles['skeleton']} ${styles['skeleton-text']} ${styles['skeleton-text-short']}`}></div>
            <div className={`${styles['skeleton']} ${styles['skeleton-text']} ${styles['skeleton-text-medium']}`}></div>
          </div>
        </div>
        <div className={styles['skeleton-date-card']}>
          <div className={`${styles['skeleton']} ${styles['skeleton-icon']}`}></div>
          <div className={styles['skeleton-date-content']}>
            <div className={`${styles['skeleton']} ${styles['skeleton-text']} ${styles['skeleton-text-short']}`}></div>
            <div className={`${styles['skeleton']} ${styles['skeleton-text']} ${styles['skeleton-text-medium']}`}></div>
          </div>
        </div>
      </div>
      
      <div className={styles['skeleton-actions']}>
        <div className={`${styles['skeleton']} ${styles['skeleton-button']}`}></div>
        <div className={`${styles['skeleton']} ${styles['skeleton-button']}`}></div>
      </div>
    </div>
  );
};

export const NavireCardSkeletonList: React.FC = () => {
  return (
    <div className={styles['skeleton-list']}>
      {[1, 2, 3].map((index) => (
        <NavireCardSkeleton key={index} />
      ))}
    </div>
  );
};
