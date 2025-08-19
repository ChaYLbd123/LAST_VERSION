'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Anchor, Ship, Building, BarChart3, X, Copy } from 'lucide-react';
import PostesTable from '../components/PostesTable';
import NaviresAquai from '../components/NaviresAquai';
import StatsCard from '../components/StatsCard';
import { Toast } from '../components/Toast';
import NavireModalPureCSS from '../components/NavireModalPureCSS';
import HistoriqueNaviresTable from '../components/HistoriqueNaviresTable';
import LocalNavigation from '../components/LocalNavigation';
import { apiFetch } from '../../../services/api';
import { useHistoriqueCount } from '../../../hooks/useHistoriqueCount';
import { fmtNum } from '../../../utils/number';
import { PosteAccostage, Navire, StatsData } from '../../../types/postes';
import styles from './postes-accostage.module.css';

export default function PostesAccostagePage() {
  // États pour les données
  const [postes, setPostes] = useState<PosteAccostage[]>([]);
  const [navires, setNavires] = useState<Navire[]>([]);
  const [stats, setStats] = useState<StatsData>({
    totalPostes: 0,
    postesDisponibles: 0,
    naviresEnQuai: 0,
    capaciteUtilisee: 0
  });

  // Hook pour récupérer le nombre d'éléments dans l'historique
  const { count: historiqueCount } = useHistoriqueCount();

  // États pour le modal
  const [showModal, setShowModal] = useState(false);
  const [editingNavire, setEditingNavire] = useState<Navire | null>(null);
  const [loading, setLoading] = useState(false);

  // États pour les notifications
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Fonction pour rafraîchir toutes les données
  const refreshAll = async () => {
    try {
      const [postesResponse, naviresResponse] = await Promise.all([
        apiFetch('/api/chef-escale/postes-capacite/'),
        apiFetch('/api/chef-escale/occupations/actives/')
      ]);

      if (postesResponse) {
        setPostes(postesResponse);
      }
      if (naviresResponse) {
        setNavires(naviresResponse);
      }

      // Recalculer les statistiques
      if (postesResponse && naviresResponse) {
        calculateStats(postesResponse, naviresResponse);
      }
    } catch (error) {
      console.error('Erreur lors du rafraîchissement:', error);
    }
  };

  // Fonction pour calculer les statistiques
  const calculateStats = (postesData: PosteAccostage[], naviresData: Navire[]) => {
    const totalPostes = postesData.length;
    const postesDisponibles = postesData.filter(p => p.etat_poste === 'non utilisé').length;
    const naviresEnQuai = naviresData.length;
    const capaciteUtilisee = totalPostes > 0 ? ((totalPostes - postesDisponibles) / totalPostes) * 100 : 0;

    setStats({
      totalPostes,
      postesDisponibles,
      naviresEnQuai,
      capaciteUtilisee
    });
  };

  // Fonction pour ouvrir le modal d'ajout
  const handleAddNavire = () => {
    console.log('🔍 handleAddNavire appelé');
    setEditingNavire(null);
    setShowModal(true);
    console.log('🔍 showModal mis à true, editingNavire mis à null');
  };

  // Fonction pour ouvrir le modal d'édition
  const handleEditNavire = (navire: Navire) => {
    console.log('🔍 handleEditNavire appelé pour:', navire.num_escale);
    setEditingNavire(navire);
    setShowModal(true);
    console.log('🔍 showModal mis à true, editingNavire mis à jour');
  };

  // Fonction pour fermer le modal
  const handleModalClose = () => {
    console.log('🔍 handleModalClose appelé');
    setShowModal(false);
    setEditingNavire(null);
    console.log('🔍 showModal mis à false');
  };

  // Fonction pour soumettre le formulaire
  const handleSubmit = async (formData: Partial<Navire>, posteId: string, navireAmarreMaintenant: boolean) => {
    setLoading(true);

    try {
      if (editingNavire) {
        // Mise à jour - utiliser les champs autorisés par NavireUpdateSerializer
        const updateData: any = {
          nom_navire: formData.nom_navire,
          longueur_navire_en_m: formData.longueur_navire_en_m,
          largeur_navire_en_m: formData.largeur_navire_en_m,
          profondeur_navire_en_m: formData.profondeur_navire_en_m,
          provenance: formData.provenance || 'Non spécifié',
          destination: formData.destination || 'Non spécifié',
          date_arrivee_estimee: formData.date_arrivee_estimee || new Date().toISOString(),
          date_depart_estimee: formData.date_depart_estimee || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          ...(formData.date_arrivee_reelle && { date_arrivee_reelle: formData.date_arrivee_reelle }),
          ...(navireAmarreMaintenant && {
            date_arrivee_reelle: formData.date_arrivee_reelle || formData.date_arrivee_estimee || new Date().toISOString()
          })
        };

        // Si le poste change, utiliser id_poste directement
        if (posteId !== editingNavire.id_poste) {
          updateData.id_poste = posteId;
        }

        const url = `/api/chef-escale/navires/${editingNavire.num_escale}/`;
        const response = await apiFetch(url, {
          method: 'PATCH',
          body: JSON.stringify(updateData)
        });
        if (response) {
          setToast({ type: 'success', message: 'Navire mis à jour avec succès' });
          handleModalClose();
          refreshAll();
        }
      } else {
        // Création - utiliser tous les champs nécessaires
        const navireData: Partial<Navire> = {
          ...formData,
          id_poste: posteId,
          provenance: formData.provenance || 'Non spécifié',
          destination: formData.destination || 'Non spécifié',
          etat_navire: 'A QUAI',
          date_arrivee_estimee: formData.date_arrivee_estimee || new Date().toISOString(),
          date_depart_estimee: formData.date_depart_estimee || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          ...(formData.date_arrivee_reelle && { date_arrivee_reelle: formData.date_arrivee_reelle }),
          ...(navireAmarreMaintenant && {
            date_arrivee_reelle: formData.date_arrivee_reelle || formData.date_arrivee_estimee || new Date().toISOString()
          })
        };

        const url = '/api/chef-escale/navires/arrivee/';
        const response = await apiFetch(url, {
          method: 'POST',
          body: JSON.stringify(navireData)
        });
        if (response) {
          setToast({ type: 'success', message: 'Navire ajouté avec succès' });
          handleModalClose();
          setTimeout(async () => {
            await refreshAll();
          }, 1000);
        }
      }
    } catch (err: any) {
      setToast({ type: 'error', message: err.message || 'Erreur lors de la sauvegarde' });
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour appareiller un navire
  const handleAppareillage = async (numEscale: string) => {
    try {
      const response = await apiFetch(`/api/chef-escale/navires/${numEscale}/appareillage/`, {
        method: 'POST',
        body: JSON.stringify({})
      });
      
      if (response) {
        setToast({ type: 'success', message: 'Navire appareillé avec succès' });
        refreshAll();
      }
    } catch (error: any) {
      setToast({ type: 'error', message: error.message || 'Erreur lors de l\'appareillage' });
    }
  };

  // Fonction pour gérer la modification d'un navire
  const handleNavireModifie = async (navire: Navire) => {
    try {
      // Traiter la modification (le modal a déjà fait l'API call)
      console.log('Navire modifié avec succès:', navire);
      
      // Rafraîchir les données pour afficher les changements
      await refreshAll();
      
      // Afficher un message de succès
      setToast({ type: 'success', message: 'Navire modifié avec succès' });
      
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
      setToast({ type: 'error', message: 'Erreur lors de la modification du navire' });
    }
  };

  // Charger les données au montage du composant
  useEffect(() => {
    refreshAll();
  }, []);

  return (
    <div className={styles.container}>
      {/* En-tête de la page */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.headerLeft}>
            <h1 className={styles.pageTitle}>
              <Anchor className={styles.pageIcon} />
              Postes d'Accostage
            </h1>
            <p className={styles.pageDescription}>
              Gestion des postes d'accostage et des navires à quai
            </p>
          </div>
          <div className={styles.headerRight}>
            <button
              onClick={handleAddNavire}
              className={styles.addButton}
            >
              <Plus size={20} />
              Ajouter un Navire
            </button>
          </div>
        </div>
      </div>

      {/* Cartes de statistiques */}
      <div className={styles.statsGrid}>
        <StatsCard
          title="Total Postes"
          value={stats.totalPostes}
          description="Postes d'accostage disponibles"
          icon={Anchor}
          color="primary"
        />
        <StatsCard
          title="Postes Disponibles"
          value={stats.postesDisponibles}
          description="Postes libres actuellement"
          icon={Ship}
          color="success"
        />
        <StatsCard
          title="Navires à Quai"
          value={stats.naviresEnQuai}
          description="Navires actuellement accostés"
          icon={Building}
          color="warning"
        />
        <StatsCard
          title="Capacité Utilisée"
          value={`${stats.capaciteUtilisee.toFixed(1)}%`}
          description="Taux d'occupation actuel"
          icon={BarChart3}
          color="info"
        />
      </div>

      {/* Navigation locale */}
      <LocalNavigation
        postesCount={stats.totalPostes}
        naviresCount={stats.naviresEnQuai}
        historiqueCount={historiqueCount}
      />

      {/* Section des postes d'accostage */}
      <div id="section-postes" className={styles.postesSection}>
        <h2 className={styles.sectionTitle}>
          <Anchor className={styles.sectionIcon} />
          Postes d'Accostage
        </h2>
        <PostesTable postes={postes} />
      </div>

      {/* Section des navires à quai */}
      <div id="section-a-quai" className={styles.naviresSection}>
        <h2 className={styles.sectionTitle}>
          <Ship className={styles.sectionIcon} />
          Navires à Quai
        </h2>
        <NaviresAquai
          navires={navires}
          onEditNavire={handleEditNavire}
          onAppareillage={handleAppareillage}
          onRefresh={refreshAll}
          onNavireModifie={handleNavireModifie}
        />
      </div>

      {/* Section d'historique des navires */}
      <HistoriqueNaviresTable />

      {/* Modal d'ajout/modification de navire */}
      <NavireModalPureCSS
        open={showModal}
        onOpenChange={setShowModal}
        onSuccess={(navireData: Partial<Navire>) => {
          // Gérer le succès ici si nécessaire
          console.log('Navire créé/modifié avec succès:', navireData);
          refreshAll(); // Rafraîchir les données pour afficher le nouveau navire
        }}
        navire={editingNavire || undefined}
        postes={postes}
      />

      {/* Toast de notification */}
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          isVisible={!!toast}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
