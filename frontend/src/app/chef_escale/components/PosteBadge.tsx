import React from 'react';
import styles from '../chef-escale-enhanced.module.css';

interface PosteBadgeProps {
  poste: string;
  className?: string;
}

export const PosteBadge: React.FC<PosteBadgeProps> = ({ poste, className = '' }) => {
  return (
    <span 
      className={`${styles['poste-badge']} ${className}`}
      data-tooltip={`Poste ${poste}`}
      title={`Poste ${poste}`}
    >
      {poste}
    </span>
  );
};
