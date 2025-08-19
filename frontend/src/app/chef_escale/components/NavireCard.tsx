import React from 'react';
import { Calendar, Edit, Ship, MapPin } from 'lucide-react';
import StateBadge from './StateBadge';
import styles from './NaviresQuai.module.css';

interface Navire {
  id_occupation: number;
  id_poste: string;
  num_escale: string;
  nom_navire: string;
  etat_navire: string;
  date_arrivee_estimee: string | null;
  date_arrivee_reelle: string | null;
  date_depart_estimee: string | null;
  date_depart_reelle: string | null;
}

interface NavireCardProps {
  navire: Navire;
  onEditNavire: (navire: Navire) => void;
  onAmarrage: (numEscale: string) => Promise<void>;
  onAppareillage: (numEscale: string) => Promise<void>;
  onRefresh: () => void;
}

export default function NavireCard({ navire, onEditNavire, onAmarrage, onAppareillage, onRefresh }: NavireCardProps) {
  const formatDateTime = (dateString: string | null) => {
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

  const canAppareiller = navire.etat_navire === 'A QUAI' && !navire.date_depart_reelle;
  const canAmarrage = navire.etat_navire === 'PRÉVU' || navire.etat_navire === 'EN RADE';

  const handleAppareillerClick = async () => {
    if (canAppareiller) {
      try {
        await onAppareillage(navire.num_escale);
        onRefresh();
      } catch (error) {
        console.error('Erreur lors de l\'appareillage:', error);
      }
    }
  };

  const handleAmarrageClick = async () => {
    if (canAmarrage) {
      try {
        await onAmarrage(navire.num_escale);
        onRefresh();
      } catch (error) {
        console.error('Erreur lors de l\'amarrage:', error);
      }
    }
  };

  return (
    <div className={styles['navire-card']}>
      {/* En-tête de la carte */}
      <div className={styles['navire-header']}>
        <div className={styles['navire-info']}>
          <h4 className={styles['navire-title']} title={navire.nom_navire}>
            {navire.nom_navire}
          </h4>
          <p className={styles['navire-subtitle']}>
            Escale {navire.num_escale}
          </p>
        </div>
        <StateBadge etat={navire.etat_navire} />
      </div>

      {/* Grille des horaires */}
      <div className={styles['horaires-grid']}>
        {/* Colonne gauche : ETA et ATA */}
        <div className={styles['horaire-item']}>
          <div className={styles['horaire-icon']}>
            <Calendar />
          </div>
          <div className={styles['horaire-content']}>
            <div className={styles['horaire-label']}>ETA</div>
            <div className={styles['horaire-value']}>
              {formatDateTime(navire.date_arrivee_estimee)}
            </div>
          </div>
        </div>

        <div className={styles['horaire-item']}>
          <div className={styles['horaire-icon']}>
            <Calendar />
          </div>
          <div className={styles['horaire-content']}>
            <div className={styles['horaire-label']}>ATA</div>
            <div className={styles['horaire-value']}>
              {formatDateTime(navire.date_arrivee_reelle)}
            </div>
          </div>
        </div>

        {/* Colonne droite : ETD et ATD */}
        <div className={styles['horaire-item']}>
          <div className={styles['horaire-icon']}>
            <Calendar />
          </div>
          <div className={styles['horaire-content']}>
            <div className={styles['horaire-label']}>ETD</div>
            <div className={styles['horaire-value']}>
              {formatDateTime(navire.date_depart_estimee)}
            </div>
          </div>
        </div>

        <div className={styles['horaire-item']}>
          <div className={styles['horaire-icon']}>
            <Calendar />
          </div>
          <div className={styles['horaire-content']}>
            <div className={styles['horaire-label']}>ATD</div>
            <div className={styles['horaire-value']}>
              {formatDateTime(navire.date_depart_reelle)}
            </div>
          </div>
        </div>
      </div>

      {/* Footer de la carte */}
      <div className={styles['navire-footer']}>
        <div className={styles['poste-chip']}>
          <MapPin />
          Poste {navire.id_poste}
        </div>
        
        <div className={styles['navire-actions']}>
          <button
            className={`${styles['action-button']} ${styles['modifier']}`}
            onClick={() => onEditNavire(navire)}
            aria-label={`Modifier le navire ${navire.num_escale}`}
          >
            <Edit />
            Modifier
          </button>
          
          {canAmarrage && (
            <button
              className={`${styles['action-button']} ${styles['amarrage']}`}
              onClick={handleAmarrageClick}
              aria-label={`Amarrer le navire ${navire.num_escale}`}
            >
              <MapPin />
              Amarrer
            </button>
          )}
          
          {canAppareiller && (
            <button
              className={`${styles['action-button']} ${styles['appareiller']}`}
              onClick={handleAppareillerClick}
              aria-label={`Faire appareiller le navire ${navire.num_escale}`}
            >
              <Ship />
              Appareiller
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
