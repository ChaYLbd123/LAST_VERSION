import React, { useState } from 'react';
import { 
  NavireCard, 
  NavireCardSkeletonList, 
  PosteBadge,
  DateCard,
  ActionButton,
  Skeleton
} from './EnhancedComponents';
import { NavireDetailsModal } from './NavireDetailsModal';
import { Calendar, Clock, Ship, Eye, Edit, Trash2, Plus } from 'lucide-react';
import styles from '../chef-escale-enhanced.module.css';

// Données de démonstration
const demoNavire = {
  id: 1,
  nom: "MSC OSCAR",
  type: "Porte-conteneurs",
  statut: "À quai",
  poste_accostage: "12",
  date_arrivee: "2025-01-27T08:00:00Z",
  date_depart: "2025-01-28T18:00:00Z",
  provenance: "Tanger",
  consignataire: "MSC Morocco",
  operateur: "MSC",
  numero_escale: "123/25",
  longueur: "366",
  largeur: "48",
  tirant_eau: "16.5",
  tonnage: "192000"
};

export const EnhancedDemo: React.FC = () => {
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleAppareiller = () => {
    alert('Fonction appareiller appelée !');
  };

  const handleEdit = () => {
    alert('Fonction modifier appelée !');
  };

  const handleDuplicate = () => {
    alert('Fonction dupliquer appelée !');
  };

  const handleDelete = () => {
    alert('Fonction supprimer appelée !');
  };

  const handleDetails = () => {
    setIsDetailsModalOpen(true);
  };

  const toggleLoading = () => {
    setIsLoading(!isLoading);
  };

  return (
    <div className={styles['enhanced-font']} style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ 
        fontSize: '2rem', 
        fontWeight: '700', 
        color: '#1f2937',
        marginBottom: '2rem',
        textAlign: 'center'
      }}>
        🚢 Démonstration des Composants Améliorés
      </h1>

      {/* Section Badges de Poste */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ 
          fontSize: '1.5rem', 
          fontWeight: '600', 
          color: '#374151',
          marginBottom: '1.5rem'
        }}>
          🏷️ Badges de Poste d'Accostage
        </h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <PosteBadge poste="12" />
          <PosteBadge poste="13" />
          <PosteBadge poste="14" />
          <PosteBadge poste="15" />
          <PosteBadge poste="16" />
          <PosteBadge poste="16bis" />
          <PosteBadge poste="17" />
          <PosteBadge poste="RORO" />
        </div>
        <p style={{ 
          fontSize: '0.875rem', 
          color: '#6b7280', 
          marginTop: '1rem',
          fontStyle: 'italic'
        }}>
          Passez la souris sur les badges pour voir les tooltips
        </p>
      </section>

      {/* Section Cartes de Date */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ 
          fontSize: '1.5rem', 
          fontWeight: '600', 
          color: '#374151',
          marginBottom: '1.5rem'
        }}>
          📅 Cartes de Date avec Icônes
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
          <DateCard 
            date="27/01/2025"
            label="Date d'arrivée"
            icon={<Calendar size={16} />}
          />
          <DateCard 
            date="08:00"
            label="Heure d'arrivée"
            icon={<Clock size={16} />}
          />
          <DateCard 
            date="28/01/2025"
            label="Date de départ"
            icon={<Ship size={16} />}
          />
        </div>
      </section>

      {/* Section Boutons d'Action */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ 
          fontSize: '1.5rem', 
          fontWeight: '600', 
          color: '#374151',
          marginBottom: '1.5rem'
        }}>
          🔘 Boutons d'Action Modernes
        </h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <ActionButton variant="primary" icon={<Eye size={16} />}>
            Détails
          </ActionButton>
          <ActionButton variant="secondary" icon={<Edit size={16} />}>
            Modifier
          </ActionButton>
          <ActionButton variant="success" icon={<Plus size={16} />}>
            Dupliquer
          </ActionButton>
          <ActionButton variant="warning" icon={<Ship size={16} />}>
            Appareiller
          </ActionButton>
          <ActionButton variant="danger" icon={<Trash2 size={16} />}>
            Supprimer
          </ActionButton>
        </div>
      </section>

      {/* Section Skeleton Loading */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ 
          fontSize: '1.5rem', 
          fontWeight: '600', 
          color: '#374151',
          marginBottom: '1.5rem'
        }}>
          ⚡ Skeleton Loading
        </h2>
        <div style={{ marginBottom: '1rem' }}>
          <ActionButton onClick={toggleLoading} variant="primary">
            {isLoading ? 'Arrêter le loading' : 'Démarrer le loading'}
          </ActionButton>
        </div>
        
        {isLoading ? (
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <Skeleton type="avatar" />
              <div style={{ flex: 1 }}>
                <Skeleton type="text" width="long" />
                <Skeleton type="text" width="medium" />
              </div>
            </div>
            <Skeleton type="text" width="short" />
            <Skeleton type="text" width="long" />
          </div>
        ) : (
          <p style={{ color: '#6b7280', fontStyle: 'italic' }}>
            Cliquez sur le bouton pour voir le skeleton loading
          </p>
        )}
      </section>

      {/* Section Carte de Navire */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ 
          fontSize: '1.5rem', 
          fontWeight: '600', 
          color: '#374151',
          marginBottom: '1.5rem'
        }}>
          🚢 Carte de Navire Améliorée
        </h2>
        <NavireCard
          navire={demoNavire}
          onAppareiller={handleAppareiller}
          onEdit={handleEdit}
          onDuplicate={handleDuplicate}
          onDelete={handleDelete}
          onDetails={handleDetails}
        />
      </section>

      {/* Section Skeleton de Cartes */}
      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ 
          fontSize: '1.5rem', 
          fontWeight: '600', 
          color: '#374151',
          marginBottom: '1.5rem'
        }}>
          🎭 Skeleton de Cartes de Navire
        </h2>
        <NavireCardSkeletonList count={2} />
      </section>

      {/* Modale de Détails */}
      <NavireDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        navire={demoNavire}
        onAppareiller={handleAppareiller}
        onEdit={handleEdit}
        onDuplicate={handleDuplicate}
        onDelete={handleDelete}
      />

      {/* Guide d'utilisation */}
      <section style={{ 
        marginTop: '4rem', 
        padding: '2rem', 
        backgroundColor: '#f8fafc', 
        borderRadius: '1rem',
        border: '1px solid #e2e8f0'
      }}>
        <h2 style={{ 
          fontSize: '1.5rem', 
          fontWeight: '600', 
          color: '#374151',
          marginBottom: '1.5rem'
        }}>
          📚 Guide d'Utilisation
        </h2>
        
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              🎨 Styles CSS
            </h3>
            <p style={{ color: '#6b7280', lineHeight: '1.6' }}>
              Importez le fichier <code>chef-escale-enhanced.module.css</code> pour utiliser tous les styles modernes.
            </p>
          </div>
          
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              🧩 Composants
            </h3>
            <p style={{ color: '#6b7280', lineHeight: '1.6' }}>
              Utilisez les composants <code>NavireCard</code>, <code>PosteBadge</code>, <code>DateCard</code>, etc.
              pour une interface cohérente et moderne.
            </p>
          </div>
          
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              🎯 Intégration
            </h3>
            <p style={{ color: '#6b7280', lineHeight: '1.6' }}>
              Remplacez progressivement les anciens composants par les nouveaux pour une migration en douceur.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
