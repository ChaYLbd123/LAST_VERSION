import React from 'react';
import { X, Edit, Ship, Calendar, MapPin } from 'lucide-react';
import styles from '../chef-escale-enhanced.module.css';

interface Navire {
  id_occupation: number;
  id_poste: string;
  num_escale: string;
  nom_navire: string;
  etat_navire: string;
  date_debut: string;
  date_arrivee_estimee: string | null;
  date_arrivee_reelle: string | null;
  date_depart_estimee: string | null;
  date_depart_reelle: string | null;
}

interface NavireDetailsModalProps {
  isOpen: boolean;
  navire: Navire;
  onClose: () => void;
  onEdit: () => void;
}

export const NavireDetailsModal: React.FC<NavireDetailsModalProps> = ({
  isOpen,
  navire,
  onClose,
  onEdit
}) => {
  if (!isOpen) return null;

  const formatDateTime = (dateString?: string | null) => {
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

  return (
    <div className={styles['modal-overlay']}>
      <div className={styles['modal-content']}>
        <div className={styles['modal-header']}>
          <h2 className={styles['modal-title']}>
            Détails du navire
          </h2>
          <button
            onClick={onClose}
            className={styles['modal-close']}
            aria-label="Fermer"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className={styles['modal-body']}>
          <div className={styles['navire-info-grid']}>
            <div className={styles['navire-info-group']}>
              <div className={styles['info-label']}>
                <Ship size={16} />
                Nom du navire
              </div>
              <div className={styles['info-value']}>
                {navire.nom_navire}
              </div>
            </div>
            
            <div className={styles['navire-info-group']}>
              <div className={styles['info-label']}>
                <MapPin size={16} />
                Poste d'accostage
              </div>
              <div className={styles['info-value']}>
                {navire.id_poste || 'Non assigné'}
              </div>
            </div>
            
            <div className={styles['navire-info-group']}>
              <div className={styles['info-label']}>
                <Calendar size={16} />
                N° d'escale
              </div>
              <div className={styles['info-value']}>
                {navire.num_escale}
              </div>
            </div>
            
            <div className={styles['navire-info-group']}>
              <div className={styles['info-label']}>
                Statut
              </div>
              <div className={styles['info-value']}>
                <span className={`${styles['etat-badge']} ${styles[`etat-${navire.etat_navire.toLowerCase().includes('quai') ? 'default' : 'secondary'}`]}`}>
                  {navire.etat_navire}
                </span>
              </div>
            </div>
          </div>
          
          <div className={styles['navire-dates']}>
            <div className={styles['date-card']}>
              <div className={styles['date-icon']}>
                <Calendar size={16} />
              </div>
              <div>
                <div className={styles['info-label']}>ETA</div>
                <div className={styles['info-value']}>
                  {formatDateTime(navire.date_arrivee_estimee)}
                </div>
              </div>
            </div>
            
            <div className={styles['date-card']}>
              <div className={styles['date-icon']}>
                <Calendar size={16} />
              </div>
              <div>
                <div className={styles['info-label']}>ATA</div>
                <div className={styles['info-value']}>
                  {formatDateTime(navire.date_arrivee_reelle)}
                </div>
              </div>
            </div>
            
            <div className={styles['date-card']}>
              <div className={styles['date-icon']}>
                <Calendar size={16} />
              </div>
              <div>
                <div className={styles['info-label']}>ETD</div>
                <div className={styles['info-value']}>
                  {formatDateTime(navire.date_depart_estimee)}
                </div>
              </div>
            </div>
            
            <div className={styles['date-card']}>
              <div className={styles['date-icon']}>
                <Calendar size={16} />
              </div>
              <div>
                <div className={styles['info-label']}>ATD</div>
                <div className={styles['info-value']}>
                  {formatDateTime(navire.date_depart_reelle)}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className={styles['modal-actions']}>
          <button
            onClick={onEdit}
            className={`${styles['action-button']} ${styles['action-primary']}`}
          >
            <Edit size={16} />
            Modifier
          </button>
          
          <button
            onClick={onClose}
            className={styles['modal-button-cancel']}
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
