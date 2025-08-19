"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FaArrowLeft, FaEdit, FaTrash, FaPlay, FaStop, FaTimes, FaSearch, FaFilter } from 'react-icons/fa';
import styles from "../affectations.module.css";

interface Affectation {
  id: string;
  code_affectation: string;
  type_affectation: string;
  statut: string;
  date_debut: string;
  date_fin: string;
  equipe_nom: string;
  navire_nom: string;
  poste: string;
}

const GestionAffectationsPage = () => {
  const router = useRouter();
  const [affectations, setAffectations] = useState<Affectation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    // Simuler le chargement des affectations
    // Ici vous pourriez appeler votre API
    setTimeout(() => {
      setAffectations([
        {
          id: "1",
          code_affectation: "AFF20250101001",
          type_affectation: "Chargement",
          statut: "planifiee",
          date_debut: "2025-01-15T08:00:00",
          date_fin: "2025-01-15T16:00:00",
          equipe_nom: "Équipe A",
          navire_nom: "Navire Alpha",
          poste: "Poste 1"
        },
        {
          id: "2",
          code_affectation: "AFF20250101002",
          type_affectation: "Déchargement",
          statut: "en_cours",
          date_debut: "2025-01-15T06:00:00",
          date_fin: "2025-01-15T14:00:00",
          equipe_nom: "Équipe B",
          navire_nom: "Navire Beta",
          poste: "Poste 2"
        }
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const handleRetour = () => {
    router.push('/chef_escale/affectations');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planifiee': return '#ffc107';
      case 'en_cours': return '#28a745';
      case 'terminee': return '#6c757d';
      case 'annulee': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'planifiee': return 'Planifiée';
      case 'en_cours': return 'En cours';
      case 'terminee': return 'Terminée';
      case 'annulee': return 'Annulée';
      default: return status;
    }
  };

  const filteredAffectations = affectations.filter(affectation => {
    const matchesSearch = affectation.code_affectation.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         affectation.navire_nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         affectation.equipe_nom.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || affectation.statut === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className={styles.dashboardContainer}>
        <div className={styles.header}>
          <button onClick={handleRetour} className={styles.backButton}>
            <FaArrowLeft /> Retour
          </button>
          <h1 className={styles.title}>Gestion des Affectations</h1>
        </div>
        <div className={styles.loadingContainer}>
          <p>Chargement des affectations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.dashboardContainer}>
      <div className={styles.header}>
        <button onClick={handleRetour} className={styles.backButton}>
          <FaArrowLeft /> Retour
        </button>
        <h1 className={styles.title}>Gestion des Affectations</h1>
        <p className={styles.subtitle}>
          Consulter et modifier les affectations existantes
        </p>
      </div>

      {/* Filtres et recherche */}
      <div className={styles.filtersSection}>
        <div className={styles.searchContainer}>
          <FaSearch className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Rechercher par code, navire ou équipe..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        
        <div className={styles.filterContainer}>
          <FaFilter className={styles.filterIcon} />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="">Tous les statuts</option>
            <option value="planifiee">Planifiée</option>
            <option value="en_cours">En cours</option>
            <option value="terminee">Terminée</option>
            <option value="annulee">Annulée</option>
          </select>
        </div>
      </div>

      {/* Liste des affectations */}
      <div className={styles.affectationsList}>
        {filteredAffectations.length === 0 ? (
          <div className={styles.emptyState}>
            <p>Aucune affectation trouvée</p>
          </div>
        ) : (
          filteredAffectations.map((affectation) => (
            <div key={affectation.id} className={styles.affectationCard}>
              <div className={styles.affectationHeader}>
                <div className={styles.affectationCode}>
                  {affectation.code_affectation}
                </div>
                <div 
                  className={styles.affectationStatus}
                  style={{ backgroundColor: getStatusColor(affectation.statut) }}
                >
                  {getStatusLabel(affectation.statut)}
                </div>
              </div>
              
              <div className={styles.affectationContent}>
                <div className={styles.affectationInfo}>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Type:</span>
                    <span className={styles.infoValue}>{affectation.type_affectation}</span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Équipe:</span>
                    <span className={styles.infoValue}>{affectation.equipe_nom}</span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Navire:</span>
                    <span className={styles.infoValue}>{affectation.navire_nom}</span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Poste:</span>
                    <span className={styles.infoValue}>{affectation.poste}</span>
                  </div>
                </div>
                
                <div className={styles.affectationSchedule}>
                  <div className={styles.scheduleItem}>
                    <span className={styles.scheduleLabel}>Début:</span>
                    <span className={styles.scheduleTime}>
                      {new Date(affectation.date_debut).toLocaleString('fr-FR')}
                    </span>
                  </div>
                  <div className={styles.scheduleItem}>
                    <span className={styles.scheduleLabel}>Fin:</span>
                    <span className={styles.scheduleTime}>
                      {new Date(affectation.date_fin).toLocaleString('fr-FR')}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className={styles.affectationActions}>
                {affectation.statut === 'planifiee' && (
                  <button className={styles.actionButton} style={{ backgroundColor: '#28a745' }}>
                    <FaPlay /> Démarrer
                  </button>
                )}
                {affectation.statut === 'en_cours' && (
                  <button className={styles.actionButton} style={{ backgroundColor: '#6c757d' }}>
                    <FaStop /> Terminer
                  </button>
                )}
                {affectation.statut !== 'terminee' && affectation.statut !== 'annulee' && (
                  <button className={styles.actionButton} style={{ backgroundColor: '#dc3545' }}>
                    <FaTimes /> Annuler
                  </button>
                )}
                <button className={styles.actionButton} style={{ backgroundColor: '#005baa' }}>
                  <FaEdit /> Modifier
                </button>
                <button className={styles.actionButton} style={{ backgroundColor: '#6c757d' }}>
                  <FaTrash /> Supprimer
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default GestionAffectationsPage;
