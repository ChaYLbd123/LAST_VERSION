'use client';

import React, { useState, useEffect } from 'react';
import { Search, Filter, RefreshCw, Ship, AlertTriangle } from 'lucide-react';
import NavireCard from './NavireCard';
import { NavireCardSkeletonList } from './NavireCardSkeleton';
import { StatsCards } from './StatsCards';
import { EnhancedFilters } from './EnhancedFilters';
import { NavireDetailsModal } from './NavireDetailsModal';
import NavireModal from './NavireModal';
import { ToastContainer } from './ToastContainer';
import { apiFetch } from '../../../services/api';
// Imports des fonctions API POSTE_ACCOSTAGE/NAVIRES - seront reconnectés plus tard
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

interface Poste {
  id_poste: string;
  longueur_poste_en_m: number;
  largeur_poste_en_m: number;
  profondeur_poste_en_m: number;
  longueur_restante: number;
  largeur_restante: number;
}

export const EnhancedNaviresAQuai: React.FC = () => {
  const [navires, setNavires] = useState<Navire[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingNavire, setEditingNavire] = useState<Navire | null>(null);
  const [filtrePoste, setFiltrePoste] = useState("Tous");
  const [searchTerm, setSearchTerm] = useState("");

  const [postesDisponibles, setPostesDisponibles] = useState<string[]>([]);
  const [selectedNavire, setSelectedNavire] = useState<Navire | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [postes, setPostes] = useState<Poste[]>([]);

  useEffect(() => {
    const abortController = new AbortController();
    
    const loadData = async () => {
      try {
        await Promise.all([
          loadNavires(),
          loadPostesDisponibles()
        ]);
      } catch (error) {
        if (!abortController.signal.aborted) {
          console.warn('Erreur lors du chargement des données:', error);
        }
      }
    };
    
    loadData();
    
    return () => {
      abortController.abort();
    };
  }, []);

  // Recharger les navires quand les filtres changent
  useEffect(() => {
    loadNavires();
  }, [filtrePoste, searchTerm]);

  const loadNavires = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Données de démonstration temporaires pour tester les cartes harmonisées
      const naviresDemo = [
        {
          id_occupation: 1,
          id_poste: "12",
          num_escale: "2024-001",
          nom_navire: "MSC Oscar - Un très long nom de navire pour tester la troncature",
          etat_navire: "A QUAI",
          date_debut: new Date().toISOString(),
          date_arrivee_estimee: "2024-01-15T08:00:00Z",
          date_arrivee_reelle: "2024-01-15T08:30:00Z",
          date_depart_estimee: "2024-01-17T16:00:00Z",
          date_depart_reelle: null
        },
        {
          id_occupation: 2,
          id_poste: "13",
          num_escale: "2024-002",
          nom_navire: "CMA CGM Marco Polo",
          etat_navire: "EN RADE",
          date_debut: new Date().toISOString(),
          date_arrivee_estimee: "2024-01-16T10:00:00Z",
          date_arrivee_reelle: null,
          date_depart_estimee: "2024-01-18T14:00:00Z",
          date_depart_reelle: null
        },
        {
          id_occupation: 3,
          id_poste: "14",
          num_escale: "2024-003",
          nom_navire: "Ever Given",
          etat_navire: "APPAREILLAGE",
          date_debut: new Date().toISOString(),
          date_arrivee_estimee: "2024-01-14T06:00:00Z",
          date_arrivee_reelle: "2024-01-14T06:15:00Z",
          date_depart_estimee: "2024-01-16T20:00:00Z",
          date_depart_reelle: "2024-01-16T20:30:00Z"
        }
      ];
      
      setNavires(naviresDemo);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };



  const loadPostesDisponibles = async () => {
    try {
      // Utiliser apiFetch au lieu de fetch direct pour l'authentification
      const postesData = await apiFetch('/api/chef-escale/postes-capacite/');
      setPostes(postesData);
      setPostesDisponibles(postesData.map((p: any) => p.id_poste));
    } catch (err) {
      console.error('Erreur lors du chargement des postes:', err);
      // Pas de fallback - laisser l'erreur remonter
      setPostes([]);
      setPostesDisponibles([]);
    }
  };

  const handleCreateNavire = async (navireData: any) => {
    try {
      // Simuler la création d'un navire
      const nouveauNavire: Navire = {
        id_occupation: Date.now(),
        id_poste: navireData.id_poste,
        num_escale: navireData.num_escale,
        nom_navire: navireData.nom_navire,
        etat_navire: 'A QUAI',
        date_debut: new Date().toISOString(),
        date_arrivee_estimee: navireData.date_arrivee_estimee || null,
        date_arrivee_reelle: new Date().toISOString(),
        date_depart_estimee: navireData.date_depart_estimee || null,
        date_depart_reelle: null
      };
      
      setNavires(prev => [...prev, nouveauNavire]);
      setShowModal(false);
      setEditingNavire(null);
    } catch (err) {
      console.error('Erreur lors de la création du navire:', err);
      alert('Erreur lors de la création du navire');
    }
  };

  const handleUpdateNavire = async (navireData: any) => {
    try {
      if (!editingNavire) return;
      
      // Simuler la mise à jour d'un navire
      setNavires(prev => prev.map(navire => 
        navire.id_occupation === editingNavire.id_occupation 
          ? {
              ...navire,
              nom_navire: navireData.nom_navire,
              id_poste: navireData.id_poste_new || navire.id_poste,
              date_arrivee_estimee: navireData.date_arrivee_estimee || navire.date_arrivee_estimee,
              date_depart_estimee: navireData.date_depart_estimee || navire.date_depart_estimee
            }
          : navire
      ));
      
      setShowModal(false);
      setEditingNavire(null);
    } catch (err) {
      console.error('Erreur lors de la mise à jour du navire:', err);
      alert('Erreur lors de la mise à jour du navire');
    }
  };

  const handleAppareiller = async (navireId: number) => {
    try {
      // Fonctionnalité temporairement désactivée - sera reconnectée à POSTE_ACCOSTAGE/NAVIRES
      // Simuler un appel API réussi
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mettre à jour l'état local
      setNavires(prev => prev.map(navire => 
        navire.id_occupation === navireId 
          ? { ...navire, etat_navire: 'APPAREILLAGE' }
          : navire
      ));
      
      // Afficher le toast de succès
      if ((window as any).showToast) {
        (window as any).showToast('Navire appareillé avec succès', 'success');
      }
    } catch (error) {
      console.error('Erreur lors de l\'appareillage:', error);
      if ((window as any).showToast) {
        (window as any).showToast('Une erreur est survenue. Réessayez.', 'error');
      }
    }
  };

  const handleDupliquer = async (navire: Navire) => {
    // Fonctionnalité temporairement désactivée - sera reconnectée à POSTE_ACCOSTAGE/NAVIRES
    alert('Fonctionnalité temporairement désactivée - sera reconnectée à POSTE_ACCOSTAGE/NAVIRES');
  };

  const handleViewDetails = (navire: Navire) => {
    setSelectedNavire(navire);
    setShowDetailsModal(true);
  };

  const handleEdit = (navire: Navire) => {
    setEditingNavire(navire);
    setShowModal(true);
  };

  const handleResetFilters = () => {
    setFiltrePoste("Tous");
    setSearchTerm("");
  };

  // Calculer les statistiques
  const stats = {
    total: navires.length,
    enQuai: navires.length,
    derniereMiseAJour: new Date().toLocaleString('fr-FR')
  };

  // Filtrer les navires
  const naviresFiltres = navires.filter(navire => {
    const matchPoste = filtrePoste === "Tous" || navire.id_poste === filtrePoste;
    const matchSearch = !searchTerm || 
      navire.num_escale.toLowerCase().includes(searchTerm.toLowerCase()) ||
      navire.nom_navire.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchPoste && matchSearch;
  });

  return (
    <>
      <ToastContainer />
      <div className={styles['enhanced-container']}>
        {/* En-tête moderne */}
        <div className={styles['enhanced-header']}>
        <div className={styles['header-content']}>
          <div className={styles['header-title']}>
            <Ship size={32} className={styles['header-icon']} />
            <div>
              <h1 className={styles['main-title']}>
                Poste d'accostage — Navires à quai
              </h1>
              <p className={styles['subtitle']}>
                Gestion des navires actuellement à quai dans le port d'Agadir
              </p>
            </div>
          </div>
          
          <div className={styles['header-actions']}>
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className={styles['primary-button']}
              title="Ajouter un nouveau navire"
            >
              <Ship size={20} />
              Nouveau navire
            </button>
            
            <button
              onClick={loadNavires}
              disabled={loading}
              className={styles['secondary-button']}
              title="Actualiser les données"
            >
              <RefreshCw size={20} className={loading ? styles['spinning'] : ''} />
              Actualiser
            </button>
          </div>
        </div>
      </div>

      {/* Cartes de statistiques */}
      <StatsCards stats={stats} />

      {/* Filtres améliorés */}
      <EnhancedFilters
        filtrePoste={filtrePoste}
        searchTerm={searchTerm}
        onFiltrePosteChange={setFiltrePoste}
        onSearchTermChange={setSearchTerm}
        onReset={handleResetFilters}
        postes={postesDisponibles}
        totalNavires={navires.length}
        naviresFiltres={naviresFiltres.length}
      />

      {/* Contenu principal */}
      <div className={styles['main-content']}>
        {loading ? (
          <NavireCardSkeletonList />
        ) : error ? (
          <div className={styles['error-container']}>
            <AlertTriangle size={48} className={styles['error-icon']} />
            <h3 className={styles['error-title']}>Erreur de chargement</h3>
            <p className={styles['error-message']}>{error}</p>
            <button
              onClick={loadNavires}
              className={styles['retry-button']}
            >
              <RefreshCw size={16} />
              Réessayer
            </button>
          </div>
        ) : naviresFiltres.length === 0 ? (
          <div className={styles['empty-state']}>
            <Ship size={64} className={styles['empty-icon']} />
            <h3 className={styles['empty-title']}>
              {navires.length === 0 ? 'Aucun navire à quai' : 'Aucun résultat trouvé'}
            </h3>
            <p className={styles['empty-message']}>
              {navires.length === 0 
                ? 'Commencez par ajouter votre premier navire à quai'
                : 'Essayez de modifier vos critères de recherche'
              }
            </p>
            {navires.length === 0 && (
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className={styles['primary-button']}
              >
                <Ship size={20} />
                Ajouter un navire
              </button>
            )}
          </div>
        ) : (
          <div className={styles['navires-grid']}>
            {naviresFiltres.map((navire) => (
              <NavireCard
                key={navire.id_occupation}
                navire={{
                  id: navire.id_occupation,
                  numero_escale: navire.num_escale,
                  nom_navire: navire.nom_navire,
                  poste_accostage: navire.id_poste,
                  date_arrivee_estimee: navire.date_arrivee_estimee,
                  date_arrivee_reelle: navire.date_arrivee_reelle,
                  date_depart_estimee: navire.date_depart_estimee,
                  date_depart_reelle: navire.date_depart_reelle,
                  etat_navire: navire.etat_navire
                }}
                onEdit={handleEdit}
                onAppareiller={handleAppareiller}
                onDupliquer={() => {}} // Pas de duplication pour l'instant
              />
            ))}
          </div>
        )}
      </div>

      {/* Modale de détails */}
      {showDetailsModal && selectedNavire && (
        <NavireDetailsModal
          isOpen={showDetailsModal}
          navire={selectedNavire}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedNavire(null);
          }}
          onEdit={() => {
            setShowDetailsModal(false);
            setSelectedNavire(null);
            handleEdit(selectedNavire);
          }}
        />
      )}

      {/* Modale de création/édition */}
      {showModal && (
        <NavireModal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false);
            setEditingNavire(null);
          }}
          onSuccess={(navireData) => {
            if (editingNavire) {
              handleUpdateNavire(navireData);
            } else {
              handleCreateNavire(navireData);
            }
          }}
          navire={editingNavire ? {
            num_escale: editingNavire.num_escale,
            nom_navire: editingNavire.nom_navire,
            longueur_navire_en_m: undefined,
            largeur_navire_en_m: undefined,
            profondeur_navire_en_m: undefined,
            provenance: '',
            destination: '',
            date_arrivee_estimee: editingNavire.date_arrivee_estimee || undefined,
            date_depart_estimee: editingNavire.date_depart_estimee || undefined,
            etat_navire: 'A QUAI'
          } : undefined}
          postes={postes}
        />
      )}
      </div>
    </>
  );
};
