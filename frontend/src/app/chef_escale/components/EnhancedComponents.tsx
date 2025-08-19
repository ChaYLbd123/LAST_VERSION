import React from 'react';
import { Calendar, Clock, MapPin, Ship, Users, FileText, Eye, Edit, Trash2, Plus } from 'lucide-react';
import styles from '../chef-escale-enhanced.module.css';

// Composant Badge de Poste avec Tooltip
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

// Composant Carte de Date avec Icône
interface DateCardProps {
  date: string;
  label: string;
  icon?: React.ReactNode;
  className?: string;
}

export const DateCard: React.FC<DateCardProps> = ({ 
  date, 
  label, 
  icon = <Calendar size={16} />, 
  className = '' 
}) => {
  return (
    <div className={`${styles['date-card']} ${className}`}>
      <span className={styles['date-icon']}>
        {icon}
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

// Composant Skeleton Loading
interface SkeletonProps {
  type?: 'text' | 'avatar' | 'card';
  className?: string;
  width?: 'short' | 'medium' | 'long' | 'full';
}

export const Skeleton: React.FC<SkeletonProps> = ({ 
  type = 'text', 
  className = '', 
  width = 'medium' 
}) => {
  if (type === 'avatar') {
    return <div className={`${styles.skeleton} ${styles['skeleton-avatar']} ${className}`} />;
  }
  
  if (type === 'card') {
    return (
      <div className={`${styles['navire-card-skeleton']} ${className}`}>
        <div className={styles['skeleton-header']}>
          <div className={`${styles.skeleton} ${styles['skeleton-text']} ${styles['skeleton-text-long']}`} />
          <div className={`${styles.skeleton} ${styles['skeleton-text']} ${styles['skeleton-text-short']}`} />
        </div>
        <div className={styles['skeleton-content']}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={styles['navire-info-group']}>
              <div className={`${styles.skeleton} ${styles['skeleton-text']} ${styles['skeleton-text-short']}`} />
              <div className={`${styles.skeleton} ${styles['skeleton-text']} ${styles['skeleton-text-medium']}`} />
            </div>
          ))}
        </div>
        <div className={styles['skeleton-actions']}>
          <div className={`${styles.skeleton} ${styles['skeleton-text']} ${styles['skeleton-text-short']}`} style={{ height: '2.5rem' }} />
          <div className={`${styles.skeleton} ${styles['skeleton-text']} ${styles['skeleton-text-short']}`} style={{ height: '2.5rem' }} />
        </div>
      </div>
    );
  }
  
  return (
    <div className={`${styles.skeleton} ${styles['skeleton-text']} ${styles[`skeleton-text-${width}`]} ${className}`} />
  );
};

// Composant Bouton d'Action
interface ActionButtonProps {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  icon?: React.ReactNode;
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  variant = 'primary',
  icon,
  children,
  onClick,
  disabled = false,
  className = '',
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  return (
    <button
      className={`${styles['action-button']} ${styles[variant]} ${className}`}
      onClick={onClick}
      disabled={disabled}
      style={{ padding: sizeClasses[size] }}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </button>
  );
};

// Composant Carte de Navire Améliorée
interface NavireCardProps {
  navire: any;
  onAppareiller?: () => void;
  onEdit?: () => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
  onDetails?: () => void;
  className?: string;
}

export const NavireCard: React.FC<NavireCardProps> = ({
  navire,
  onAppareiller,
  onEdit,
  onDuplicate,
  onDelete,
  onDetails,
  className = ''
}) => {
  const formatDate = (dateString: string) => {
    if (!dateString) return 'Non spécifié';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const formatTime = (dateString: string) => {
    if (!dateString) return 'Non spécifié';
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className={`${styles['navire-card']} ${className}`}>
      <div className={styles['navire-card-header']}>
        <div>
          <h3 className={styles['navire-card-title']}>
            {navire.nom || navire.nom_navire || navire.Navire || navire.Nom || 'Non spécifié'}
          </h3>
          <p className={styles['navire-card-type']}>
            {navire.type || navire.type_navire || navire.Type || navire.TypeNavire || 'Non spécifié'}
          </p>
        </div>
        {navire.poste_accostage && (
          <PosteBadge poste={navire.poste_accostage} />
        )}
      </div>

      <div className={styles['navire-card-content']}>
        <div className={styles['navire-info-group']}>
          <span className={styles['navire-info-label']}>Date d'arrivée</span>
          <DateCard 
            date={formatDate(navire.date_arrivee || navire.date_arrivee_prevue || navire.DateArrivee)}
            label="Arrivée"
            icon={<Calendar size={16} />}
          />
        </div>

        <div className={styles['navire-info-group']}>
          <span className={styles['navire-info-label']}>Heure d'arrivée</span>
          <DateCard 
            date={formatTime(navire.date_arrivee || navire.date_arrivee_prevue || navire.DateArrivee)}
            label="Heure"
            icon={<Clock size={16} />}
          />
        </div>

        <div className={styles['navire-info-group']}>
          <span className={styles['navire-info-label']}>Provenance</span>
          <div className={styles['navire-info-value']}>
            {navire.provenance || navire.port_provenance || navire.Provenance || 'Non spécifié'}
          </div>
        </div>

        <div className={styles['navire-info-group']}>
          <span className={styles['navire-info-label']}>Consignataire</span>
          <div className={styles['navire-info-value']}>
            {navire.consignataire || navire.Consignataire || 'Non spécifié'}
          </div>
        </div>

        <div className={styles['navire-info-group']}>
          <span className={styles['navire-info-label']}>Opérateur</span>
          <div className={styles['navire-info-value']}>
            {navire.operateur || navire.Operateur || 'Non spécifié'}
          </div>
        </div>

        <div className={styles['navire-info-group']}>
          <span className={styles['navire-info-label']}>Statut</span>
          <div className={styles['navire-info-value']}>
            <span style={{
              padding: '0.25rem 0.5rem',
              borderRadius: '0.375rem',
              fontSize: '0.75rem',
              fontWeight: '600',
              backgroundColor: 
                (navire.statut || navire.situation || '').toLowerCase().includes('arrivée') ? '#d4edda' :
                (navire.statut || navire.situation || '').toLowerCase().includes('départ') ? '#f8d7da' :
                (navire.statut || navire.situation || '').toLowerCase().includes('appareillage') ? '#fff3cd' :
                '#e2e3e5',
              color: 
                (navire.statut || navire.situation || '').toLowerCase().includes('arrivée') ? '#155724' :
                (navire.statut || navire.situation || '').toLowerCase().includes('départ') ? '#721c24' :
                (navire.statut || navire.situation || '').toLowerCase().includes('appareillage') ? '#856404' :
                '#6c757d'
            }}>
              {navire.statut || navire.situation || 'Non spécifié'}
            </span>
          </div>
        </div>
      </div>

      <div className={styles['navire-card-actions']}>
        {onDetails && (
          <ActionButton
            variant="primary"
            icon={<Eye size={16} />}
            onClick={onDetails}
            size="sm"
            className={styles['details-button']}
          >
            Détails
          </ActionButton>
        )}
        
        {onEdit && (
          <ActionButton
            variant="secondary"
            icon={<Edit size={16} />}
            onClick={onEdit}
            size="sm"
          >
            Modifier
          </ActionButton>
        )}
        
        {onDuplicate && (
          <ActionButton
            variant="success"
            icon={<Plus size={16} />}
            onClick={onDuplicate}
            size="sm"
          >
            Dupliquer
          </ActionButton>
        )}
        
        {onAppareiller && (
          <ActionButton
            variant="warning"
            icon={<Ship size={16} />}
            onClick={onAppareiller}
            size="sm"
          >
            Appareiller
          </ActionButton>
        )}
        
        {onDelete && (
          <ActionButton
            variant="danger"
            icon={<Trash2 size={16} />}
            onClick={onDelete}
            size="sm"
          >
            Supprimer
          </ActionButton>
        )}
      </div>
    </div>
  );
};

// Composant Modale de Détails
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, footer }) => {
  if (!isOpen) return null;

  return (
    <div className={styles['modal-overlay']} onClick={onClose}>
      <div className={styles['modal-content']} onClick={(e) => e.stopPropagation()}>
        <div className={styles['modal-header']}>
          <h2 className={styles['modal-title']}>{title}</h2>
          <button className={styles['modal-close']} onClick={onClose}>
            ×
          </button>
        </div>
        
        <div className={styles['modal-body']}>
          {children}
        </div>
        
        {footer && (
          <div className={styles['modal-footer']}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

// Composant Skeleton Loading pour la liste
export const NavireCardSkeleton: React.FC = () => {
  return <Skeleton type="card" />;
};

// Composant Skeleton Loading pour plusieurs cartes
export const NavireCardSkeletonList: React.FC<{ count?: number }> = ({ count = 3 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <NavireCardSkeleton key={index} />
      ))}
    </>
  );
};
