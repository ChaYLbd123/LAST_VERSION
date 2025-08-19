"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FaUsers, FaExclamationTriangle, FaClock, FaHandshake, FaRobot, FaSpinner, FaCog, FaList } from 'react-icons/fa';
import styles from "./affectations.module.css";
import { 
  getAffectationsStatistiques, 
  getAffectationsJour,
  getAffectationsSemaine 
} from "../../../services/api";

interface StatistiquesAffectations {
  total_affectations: number;
  affectations_planifiees: number;
  affectations_en_cours: number;
  affectations_terminees: number;
  affectations_annulees: number;
  taux_couverture: number;
  heures_cumulees: number;
  alertes_actives: number;
}

const AffectationsPage = () => {
  const router = useRouter();
  const [statistiques, setStatistiques] = useState<StatistiquesAffectations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const chargerStatistiques = async () => {
      try {
        setLoading(true);
        const stats = await getAffectationsStatistiques();
        setStatistiques(stats);
        setError(null);
      } catch (err) {
        console.error('Erreur lors du chargement des statistiques:', err);
        setError('Erreur lors du chargement des statistiques');
        // Utiliser des valeurs par défaut en cas d'erreur
        setStatistiques({
          total_affectations: 0,
          affectations_planifiees: 0,
          affectations_en_cours: 0,
          affectations_terminees: 0,
          affectations_annulees: 0,
          taux_couverture: 0,
          heures_cumulees: 0,
          alertes_actives: 0
        });
      } finally {
        setLoading(false);
      }
    };

    chargerStatistiques();
  }, []);

  const handleManuelleClick = () => {
    router.push('/chef_escale/affectations/manuelle');
  };

  const handleAutomatiqueClick = () => {
    router.push('/chef_escale/affectations/automatique');
  };

  const handleGestionClick = () => {
    router.push('/chef_escale/affectations/gestion');
  };

  if (loading) {
    return (
      <div className={styles.dashboardContainer}>
        <div className={styles.header}>
          <h1 className={styles.title}>
            <span style={{ color: '#005baa', fontWeight: 700 }}>Affectations</span> — Chef d'escale
          </h1>
          <p className={styles.subtitle}>
            Gestion des affectations d'équipes et d'engins
          </p>
        </div>
        
        <div className={styles.loadingContainer}>
          <FaSpinner className={styles.loadingSpinner} />
          <p>Chargement des données...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.dashboardContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          <span style={{ color: '#005baa', fontWeight: 700 }}>Affectations</span> — Chef d'escale
        </h1>
        <p className={styles.subtitle}>
          Gestion des affectations d'équipes et d'engins
        </p>
      </div>

      {/* Statistiques */}
      {statistiques && (
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <FaUsers />
            </div>
            <div className={styles.statContent}>
              <h3>Total Affectations</h3>
              <p className={styles.statNumber}>{statistiques.total_affectations}</p>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <FaClock />
            </div>
            <div className={styles.statContent}>
              <h3>Planifiées</h3>
              <p className={styles.statNumber}>{statistiques.affectations_planifiees}</p>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <FaHandshake />
            </div>
            <div className={styles.statContent}>
              <h3>En Cours</h3>
              <p className={styles.statNumber}>{statistiques.affectations_en_cours}</p>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <FaExclamationTriangle />
            </div>
            <div className={styles.statContent}>
              <h3>Alertes</h3>
              <p className={styles.statNumber}>{statistiques.alertes_actives}</p>
            </div>
          </div>
        </div>
      )}

      {/* Actions principales */}
      <div className={styles.actionsSection}>
        <h2 className={styles.sectionTitle}>Actions rapides</h2>
        
        <div className={styles.actionsGrid}>
          <div 
            className={styles.actionCard}
            onClick={handleManuelleClick}
          >
            <div className={styles.actionIcon}>
              <FaList />
            </div>
            <div className={styles.actionContent}>
              <h3>Affectation Manuelle</h3>
              <p>Créer et gérer les affectations manuellement</p>
            </div>
          </div>

          <div 
            className={styles.actionCard}
            onClick={handleAutomatiqueClick}
          >
            <div className={styles.actionIcon}>
              <FaRobot />
            </div>
            <div className={styles.actionContent}>
              <h3>Affectation Automatique</h3>
              <p>Générer automatiquement les affectations</p>
            </div>
          </div>

          <div 
            className={styles.actionCard}
            onClick={handleGestionClick}
          >
            <div className={styles.actionIcon}>
              <FaCog />
            </div>
            <div className={styles.actionContent}>
              <h3>Gestion des Affectations</h3>
              <p>Consulter et modifier les affectations existantes</p>
            </div>
          </div>
        </div>
      </div>

      {/* Informations supplémentaires */}
      <div className={styles.infoSection}>
        <h2 className={styles.sectionTitle}>Informations</h2>
        <div className={styles.infoGrid}>
          <div className={styles.infoCard}>
            <h4>Statut des affectations</h4>
            <p>Suivez l'état de vos affectations en temps réel</p>
          </div>
          <div className={styles.infoCard}>
            <h4>Optimisation</h4>
            <p>Utilisez l'affectation automatique pour optimiser vos ressources</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AffectationsPage;
