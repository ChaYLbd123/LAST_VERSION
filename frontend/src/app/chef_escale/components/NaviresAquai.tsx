'use client';

import React, { useState, useEffect } from 'react';
import { Search, Filter, Ship } from 'lucide-react';
import styles from '../chef-escale-enhanced.module.css';
import NavireCardCompact from './NavireCardCompact';
import ConfirmationModal from './ConfirmationModal';
import NavireModalPureCSS from './NavireModalPureCSS';

import { usePostesCapacite } from '../../../hooks/usePostesCapacite';

interface Navire {
  num_escale: string;
  nom_navire: string;
  longueur_navire_en_m?: number;
  largeur_navire_en_m?: number;
  profondeur_navire_en_m?: number;
  provenance?: string;
  destination?: string;
  date_arrivee_estimee?: string;
  date_depart_estimee?: string;
  date_arrivee_reelle?: string;
  date_depart_reelle?: string;
  date_appareillage?: string;
  etat_navire: string;
  id_poste?: string;
}

interface NaviresAquaiProps {
  onEditNavire: (navire: Navire) => void;
  onAppareillage: (numEscale: string) => Promise<void>;
  onRefresh: () => Promise<void>; // Obligatoire maintenant
  navires: Navire[]; // Données des navires passées depuis le parent
  onNavireModifie: (navireModifie: Navire) => void; // Nouvelle prop pour la mise à jour
}

export default function NaviresAquai({ onEditNavire, onAppareillage, onRefresh, navires, onNavireModifie }: NaviresAquaiProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEtat, setFilterEtat] = useState<string>('all');
  const [appareillageLoading, setAppareillageLoading] = useState<Set<string>>(new Set());
  const [confirmationModal, setConfirmationModal] = useState<{
    isOpen: boolean;
    navire: Navire | null;
  }>({ isOpen: false, navire: null });

  // Supprimer l'état modificationModal - utiliser onEditNavire du parent


  // Hook pour récupérer les postes
  const { data: postes, refresh: refreshPostes } = usePostesCapacite();

  // Utiliser les navires passés en props au lieu de les récupérer localement
  useEffect(() => {
    // Les navires sont maintenant gérés par le parent
    setLoading(false);
  }, [navires]);

  // Les navires sont maintenant gérés par le parent via onRefresh()
  // Pas besoin de fetchNavires ni de removeNavireOptimistically

  // Fonction pour ouvrir le modal de confirmation d'appareillage
  const openConfirmationModal = (navire: Navire) => {
    setConfirmationModal({ isOpen: true, navire });
  };

  // Fonction pour fermer le modal de confirmation
  const closeConfirmationModal = () => {
    setConfirmationModal({ isOpen: false, navire: null });
  };

  // Fonction pour confirmer l'appareillage
  const confirmAppareillage = async () => {
    if (!confirmationModal.navire) return;
    
    const navire = confirmationModal.navire;
    const numEscale = navire.num_escale;
    
    // Fermer le modal
    closeConfirmationModal();
    
    // Marquer ce navire comme en cours d'appareillage
    setAppareillageLoading(prev => new Set(prev).add(numEscale));
    
    try {
      // Appeler l'API d'appareillage
      await onAppareillage(numEscale);
      
      // Succès : le parent gère la mise à jour via refreshAll()
      console.log('✅ Navire appareillé avec succès:', numEscale);
      
    } catch (err) {
      // Erreur : afficher l'erreur à l'utilisateur
      console.error('❌ Erreur lors de l\'appareillage:', err);
      setError(`Erreur lors de l'appareillage du navire ${numEscale}`);
      
    } finally {
      // Retirer le loading state
      setAppareillageLoading(prev => {
        const newSet = new Set(prev);
        newSet.delete(numEscale);
        return newSet;
      });
    }
  };

  // Fonction pour normaliser l'état du navire (gérer espaces, majuscules, etc.)
  const normalizeEtat = (etat: string): string => {
    return etat?.trim().toUpperCase().replace(/\s+/g, ' ') || '';
  };

  // Supprimer les fonctions de modal de modification - utiliser onEditNavire du parent


  // Filtrer les navires pour ne montrer que ceux qui sont actuellement à quai
  // Exclure : APPAREILLAGE, EN RADE, PRÉVU
  // Inclure : A QUAI et autres états actifs
  const filteredNavires = navires.filter(navire => {
    const etatNormalise = normalizeEtat(navire.etat_navire);
    
    // Exclure les navires qui ne sont plus à quai
    if (etatNormalise === 'APPAREILLAGE' || 
        etatNormalise === 'EN RADE' || 
        etatNormalise === 'PRÉVU' ||
        etatNormalise === 'PREVU') {
      return false;
    }
    
    const matchesSearch = navire.nom_navire.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         navire.num_escale.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEtat = filterEtat === 'all' || normalizeEtat(navire.etat_navire) === normalizeEtat(filterEtat);
    return matchesSearch && matchesEtat;
  });

  // Obtenir les états uniques pour le filtre
  const etatsUniques = Array.from(new Set(navires.map(n => n.etat_navire))).sort();

  if (loading) {
    return (
      <div className={styles.pageWrap}>
        <div className={styles.loadingContainer}>
          <div className={styles.loadingSpinner}></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.pageWrap}>
        <div className={styles.errorContainer}>
          <Ship size={48} />
          <div className={styles.errorMessage}>{error}</div>
          <button 
            className={styles.btn}
            onClick={() => onRefresh()}
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageWrap}>
      {/* Barre d'outils avec filtres */}
      <div className={styles.toolbar}>
        <div className={styles.searchGroup}>
          <label>
            <Search size={16} />
            Recherche
          </label>
          <input
            type="text"
            placeholder="Rechercher par nom ou numéro d'escale..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Rechercher un navire"
          />
        </div>

        <div className={styles.filterGroup}>
          <label>
            <Filter size={16} />
            État
          </label>
          <select
            value={filterEtat}
            onChange={(e) => setFilterEtat(e.target.value)}
            aria-label="Filtrer par état"
          >
            <option value="all">Tous les états</option>
            {etatsUniques.map((etat) => (
              <option key={etat} value={etat}>
                {etat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grille des navires avec cartes compactes */}
      {filteredNavires.length > 0 ? (
        <div className={styles.cardsGrid}>
          {filteredNavires.map((navire) => (
            <NavireCardCompact
              key={navire.num_escale}
              navire={navire}
              onEdit={() => onEditNavire(navire)}
              onSail={openConfirmationModal}
              isLoading={appareillageLoading.has(navire.num_escale)}
            />
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <Ship size={64} />
          <h3>
            {searchTerm || filterEtat !== 'all' 
              ? 'Aucun navire trouvé' 
              : 'Aucun navire à quai'
            }
          </h3>
          <p>
            {searchTerm || filterEtat !== 'all'
              ? 'Essayez de modifier vos critères de recherche ou de filtrage.'
              : 'Aucun navire n\'est actuellement à quai.'
            }
          </p>
        </div>
      )}

      {/* Résumé des résultats */}
      {filteredNavires.length > 0 && (
        <div style={{ textAlign: 'center', color: '#6b7280', fontSize: '14px', marginTop: '16px' }}>
          {filteredNavires.length} navire{filteredNavires.length > 1 ? 's' : ''} trouvé{filteredNavires.length > 1 ? 's' : ''}
          {searchTerm || filterEtat !== 'all' ? ` sur ${navires.length} total` : ''}
        </div>
      )}

      {/* Toast de notification */}
      {/* The toast component was removed as per the edit hint. */}

      {/* Modal de confirmation d'appareillage */}
      <ConfirmationModal
        isOpen={confirmationModal.isOpen}
        onClose={closeConfirmationModal}
        onConfirm={confirmAppareillage}
        title="Confirmer l'appareillage"
        message={`Êtes-vous sûr de vouloir faire appareiller le navire "${confirmationModal.navire?.nom_navire}" (Escale ${confirmationModal.navire?.num_escale}) ?`}
        confirmText="Appareiller"
        cancelText="Annuler"
        type="warning"
        isLoading={appareillageLoading.has(confirmationModal.navire?.num_escale || '')}
      />

      {/* Modal de modification supprimé - utiliser celui du composant parent */}


    </div>
  );
}
