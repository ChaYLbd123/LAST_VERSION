'use client';

import React from 'react';
import { Calendar, Edit, Ship } from 'lucide-react';
import styles from '../chef-escale-enhanced.module.css';

interface Navire {
  nom_navire: string;
  num_escale: string;
  id_poste?: string;
  date_arrivee_estimee?: string;
  date_arrivee_reelle?: string;
  date_depart_estimee?: string;
  date_depart_reelle?: string;
  etat_navire: string;
}

interface NavireCardCompactProps {
  navire: Navire;
  onEdit: (navire: Navire) => void;
  onSail: (navire: Navire) => void;
  isLoading?: boolean;
}

export default function NavireCardCompact({ navire, onEdit, onSail, isLoading }: NavireCardCompactProps) {
  // Helper pour formater les dates
  const formatDate = (dateString?: string | null): string => {
    if (!dateString) return '—';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '—';
    }
  };

  // Mapping déterministe des états pour les classes CSS
  const getStateClass = (etat: string) => {
    const stateKey = (etat || '').toUpperCase();
    const stateClass = {
      'A QUAI': 'etat-aquai',
      'EN RADE': 'etat-enrade',
      'PRÉVU': 'etat-prevu',
      'APPAREILLAGE': 'etat-appareillage',
    }[stateKey] || 'etat-default';
    
    return stateClass;
  };

  return (
    <article className={styles.card}>
      {/* Header avec titre et badge d'état */}
      <header className={styles.cardHeader}>
        <div>
          <h3 className={styles.title} title={navire.nom_navire}>
            {navire.nom_navire}
          </h3>
          <div className={styles.meta}>
            <div>Escale {navire.num_escale}</div>
            {navire.id_poste && <div>Poste {navire.id_poste}</div>}
          </div>
        </div>
        <span className={`${styles.badge} ${styles[getStateClass(navire.etat_navire)]}`}>
          {navire.etat_navire || '—'}
        </span>
      </header>

      {/* Grille des dates */}
      <div className={styles.datesGrid}>
        <div className={styles.dateTile}>
          <Calendar size={14} />
          <div>
            <div className={styles.dateLabel}>ETA</div>
            <div className={styles.dateValue}>{formatDate(navire.date_arrivee_estimee)}</div>
          </div>
        </div>
        
        <div className={styles.dateTile}>
          <Calendar size={14} />
          <div>
            <div className={styles.dateLabel}>ATA</div>
            <div className={styles.dateValue}>{formatDate(navire.date_arrivee_reelle)}</div>
          </div>
        </div>
        
        <div className={styles.dateTile}>
          <Calendar size={14} />
          <div>
            <div className={styles.dateLabel}>ETD</div>
            <div className={styles.dateValue}>{formatDate(navire.date_depart_estimee)}</div>
          </div>
        </div>
        
        <div className={styles.dateTile}>
          <Calendar size={14} />
          <div>
            <div className={styles.dateLabel}>ATD</div>
            <div className={styles.dateValue}>{formatDate(navire.date_depart_reelle)}</div>
          </div>
        </div>
      </div>

      {/* Footer avec boutons */}
      <footer className={styles.cardFooter}>
        <button
          className={`${styles.btn} ${styles.btnOutline}`}
          onClick={() => onEdit(navire)}
          aria-label={`Modifier le navire ${navire.num_escale}`}
        >
          <Edit size={16} />
          Modifier
        </button>
        

        
        <button
          className={`${styles.btn} ${styles.btnPrimary}`}
          onClick={() => onSail(navire)}
          disabled={isLoading}
          aria-label={`Faire appareiller le navire ${navire.num_escale}`}
        >
          <Ship size={16} />
          {isLoading ? 'Appareillage...' : 'Appareiller'}
        </button>
      </footer>
    </article>
  );
}
