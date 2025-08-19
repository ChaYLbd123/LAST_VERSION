'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { RefreshCw, ChevronUp, ChevronDown, AlertTriangle, Anchor, Ruler, BarChart3 } from 'lucide-react';
import { fmtNum } from '../../../utils/number';

import './postes-table.css';

// Types pour les données - Mise à jour selon vos tables de base de données
interface Poste {
  id_poste: string;
  longueur_poste_en_m?: number | null;
  largeur_poste_en_m?: number | null;
  profondeur_poste_en_m?: number | null;
  etat_poste: "utilisé" | "non utilisé" | "en maintenance";
  // Champs calculés par l'API
  capacite_restante_longueur_m?: number | null;
  capacite_restante_largeur_m?: number | null;
  capacite_restante_pct_longueur?: number | null;
  capacite_restante_pct_largeur?: number | null;
}

interface SortConfig {
  key: keyof Poste | 'capacite_restante';
  direction: 'asc' | 'desc';
}

interface PostesTableProps {
  onRefresh?: () => Promise<void>;
  postes?: any[]; // Données des postes passées depuis le parent
}

// Composant pour afficher l'état du poste avec des couleurs
const EtatBadge = ({ etat, capaciteRestante }: { etat: string; capaciteRestante: number | null | undefined }) => {
	// Déterminer l'état réel basé sur la capacité (sans changer les libellés DB)
	const getEtatReel = (etat: string, capaciteRestante: number | null | undefined) => {
		if (capaciteRestante !== null && capaciteRestante !== undefined && capaciteRestante < 100) {
			return 'utilisé';
		}
		return etat;
	};

	const etatReel = getEtatReel(etat, capaciteRestante);

	const keyClass =
		etatReel === 'utilisé'
			? 'utilise'
			: etatReel === 'non utilisé'
			? 'non-utilise'
			: etatReel === 'en maintenance'
			? 'en-maintenance'
			: 'autre';

	return <span className={`etat-badge ${keyClass}`}>{etatReel}</span>;
};

// Composant principal
export default function PostesTable({ onRefresh, postes: postesProps }: PostesTableProps) {
  const [postes, setPostes] = useState<Poste[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'id_poste', direction: 'asc' });

  // Fonction de formatage des nombres sécurisée
  const formatNumber = (value: number | null | undefined): string => {
    if (value === undefined || value === null) return '—';
    return `${fmtNum(value, 2)} m`;
  };

  // Fonction de formatage de la capacité restante - Mise à jour selon les nouvelles règles
  const formatCapaciteRestante = (poste: Poste): React.ReactNode => {
    // Fallback strict si valeurs null/undefined
    const rest_L = poste.capacite_restante_longueur_m ?? poste.longueur_poste_en_m;
    const rest_l = poste.capacite_restante_largeur_m ?? poste.largeur_poste_en_m;
    const pct_L = poste.capacite_restante_pct_longueur ?? 100;
    const pct_l = poste.capacite_restante_pct_largeur ?? 100;
    
    return (
      <>
        <span className="capacite-line">L: {formatNumber(rest_L)} ({fmtNum(pct_L, 0)}%)</span>
        <span className="capacite-line">l: {formatNumber(rest_l)} ({fmtNum(pct_l, 0)}%)</span>
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${Math.min(pct_L ?? 100, 100)}%` }}
          />
        </div>
      </>
    );
  };

  // Fonction de tri
  const sortData = useCallback((data: Poste[], config: SortConfig): Poste[] => {
    return [...data].sort((a, b) => {
      let aValue: any, bValue: any;

      if (config.key === 'capacite_restante') {
        aValue = a.capacite_restante_longueur_m ?? a.longueur_poste_en_m;
        bValue = b.capacite_restante_longueur_m ?? b.longueur_poste_en_m;
      } else {
        aValue = a[config.key];
        bValue = b[config.key];
      }

      if (aValue === undefined || aValue === null) aValue = '';
      if (bValue === undefined || bValue === null) bValue = '';

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return config.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return config.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, []);

  // Données triées
  const sortedPostes = useMemo(() => {
    return sortData(postes, sortConfig);
  }, [postes, sortConfig, sortData]);

  // Gestion du tri
  const handleSort = (key: keyof Poste | 'capacite_restante') => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Icône de tri
  const getSortIcon = (key: keyof Poste | 'capacite_restante') => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === 'asc' ? <ChevronUp className="sort-icon" /> : <ChevronDown className="sort-icon" />;
  };

  // Récupération des données depuis l'API
  const fetchData = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);

      // Utiliser le service API unifié qui gère automatiquement l'authentification JWT
      try {
        const { getPostesCapacite } = await import('../../../services/api');
        const data = await getPostesCapacite();
        setPostes(data);
      } catch (apiError: any) {
        console.error('Erreur API:', apiError);
        
        // Si erreur 401, l'utilisateur n'est pas authentifié
        if (apiError.message && apiError.message.includes('401')) {
          setError('Session expirée. Veuillez vous reconnecter.');
          // Ici on pourrait rediriger vers la page de login
          return;
        }
        
        // Autres erreurs
        setError(apiError.message || 'Erreur de chargement des données');
      }
      
    } catch (err: any) {
      console.error('Erreur lors de la récupération des postes:', err);
      setError('Erreur de chargement des données');
    } finally {
      setLoading(false);
    }
  }, []);

  // Chargement initial
  useEffect(() => {
    if (postesProps && postesProps.length > 0) {
      // Utiliser les données passées en props
      setPostes(postesProps);
      setLoading(false);
    } else {
      // Fallback : charger les données localement
      fetchData();
    }
  }, [fetchData, postesProps]);

  // Rafraîchir les données quand les props changent (pour les mises à jour de capacité)
  useEffect(() => {
    if (postesProps && postesProps.length > 0) {
      setPostes(postesProps);
    }
  }, [postesProps]);

  // Nettoyage à la destruction du composant
  useEffect(() => {
    return () => {
      setPostes([]);
      setError(null);
    };
  }, []);

  // État de chargement
  if (loading) {
    return (
      <div className="postes-table-container">
        <div className="loading-state">
          <div className="loading-icon">
            <RefreshCw />
          </div>
          <h3 className="loading-title">Chargement des données</h3>
          <p className="loading-message">Veuillez patienter...</p>
        </div>
      </div>
    );
  }

  // État d'erreur
  if (error) {
    return (
      <div className="postes-table-container">
        <div className="error-state">
          <div className="error-icon">
            <AlertTriangle />
          </div>
          <h3 className="error-title">Erreur de chargement</h3>
          <p className="error-message">{error}</p>
        </div>
      </div>
    );
  }

  // État vide
  if (postes.length === 0) {
    return (
      <div className="postes-table-container">
        <div className="empty-state">
          <div className="empty-icon">
            <Anchor />
          </div>
          <h3 className="empty-title">Aucun poste trouvé</h3>
          <p className="empty-message">Aucun poste d'accostage n'est disponible pour le moment.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="postes-table-container">
      
      {/* Table avec design amélioré */}
      <div className="postes-table-wrapper">
        <table className="postes-table">
          <thead>
            <tr>
              <th 
                className="sortable"
                onClick={() => handleSort('id_poste')}
                scope="col"
              >
                <div className="th-header-content">
                  <Anchor className="th-icon" />
                  <span>Poste</span>
                  {getSortIcon('id_poste')}
                </div>
              </th>
              <th 
                className="sortable longueur"
                onClick={() => handleSort('longueur_poste_en_m')}
                scope="col"
              >
                <div className="th-header-content">
                  <Ruler className="th-icon" />
                  <span>Longueur (m)</span>
                  {getSortIcon('longueur_poste_en_m')}
                </div>
              </th>
              <th 
                className="sortable largeur"
                onClick={() => handleSort('largeur_poste_en_m')}
                scope="col"
              >
                <div className="th-header-content">
                  <Ruler className="th-icon" />
                  <span>Largeur (m)</span>
                  {getSortIcon('largeur_poste_en_m')}
                </div>
              </th>
              <th 
                className="sortable profondeur"
                onClick={() => handleSort('profondeur_poste_en_m')}
                scope="col"
              >
                <div className="th-header-content">
                  <Ruler className="th-icon" />
                  <span>Profondeur (m)</span>
                  {getSortIcon('profondeur_poste_en_m')}
                </div>
              </th>
              <th 
                className="sortable"
                onClick={() => handleSort('etat_poste')}
                scope="col"
              >
                <div className="th-header-content">
                  <Anchor className="th-icon" />
                  <span>État</span>
                  {getSortIcon('etat_poste')}
                </div>
              </th>
              <th 
                className="sortable capacite"
                onClick={() => handleSort('capacite_restante')}
                scope="col"
              >
                <div className="th-header-content">
                  <BarChart3 className="th-icon" />
                  <span>Capacité restante</span>
                  {getSortIcon('capacite_restante')}
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedPostes.map((poste) => (
              <tr key={poste.id_poste}>
                <td>
                  <div className="cell-poste">
                    {poste.id_poste}
                  </div>
                </td>
                <td className="longueur">
                  <div className="cell-dimension">
                    {formatNumber(poste.longueur_poste_en_m)}
                  </div>
                </td>
                <td className="largeur">
                  <div className="cell-dimension">
                    {formatNumber(poste.largeur_poste_en_m)}
                  </div>
                </td>
                <td className="profondeur">
                  <div className="cell-dimension">
                    {formatNumber(poste.profondeur_poste_en_m)}
                  </div>
                </td>
                <td className="etat">
                  <div className="cell-etat">
                    <EtatBadge etat={poste.etat_poste} capaciteRestante={poste.capacite_restante_pct_longueur} />
                  </div>
                </td>
                <td className="capacite">
                  <div className="cell-capacite">
                    {formatCapaciteRestante(poste)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
