"use client";

import React, { useState, useEffect } from 'react';
import { Search, Download, Loader2, History } from 'lucide-react';
import styles from '../postes-accostage/postes-accostage.module.css';
import { apiFetch } from '../../../services/api';

interface NavireHistorique {
  num_escale: string;
  nom_navire: string;
  provenance?: string;
  destination?: string;
  date_arrivee_estimee?: string;
  date_arrivee_reelle?: string;
  date_depart_estimee?: string;
  date_depart_reelle?: string;
  date_appareillage?: string;
  etat_navire: string;
  id_poste?: string;
  longueur_navire_en_m?: number;
  largeur_navire_en_m?: number;
  profondeur_navire_en_m?: number;
}

interface HistoriqueFilters {
  q: string;
  etat: string;
  page: number;
  pageSize: number;
}

export default function HistoriqueNaviresTable() {
  const [data, setData] = useState<NavireHistorique[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  
  const [filters, setFilters] = useState<HistoriqueFilters>({
    q: '',
    etat: '',
    page: 1,
    pageSize: 20
  });

  // Charger les données
  const loadData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      if (filters.q) params.set('q', filters.q);
      if (filters.etat) params.set('etat', filters.etat);
      params.set('page', filters.page.toString());
      params.set('page_size', filters.pageSize.toString());

      const result = await apiFetch(`/api/navires/historique/?${params.toString()}`);
      setData(result.results || []);
      setTotal(result.count || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
      console.error('Erreur chargement historique:', err);
    } finally {
      setLoading(false);
    }
  };

  // Effet initial et lors du changement de filtres
  useEffect(() => {
    loadData();
  }, [filters.q, filters.etat, filters.page, filters.pageSize]);

  // Pagination
  const goToPage = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  // Export CSV
  const exportCSV = () => {
    if (!data.length) return;
    
    const headers = [
      'Numéro d\'escale',
      'Nom du navire',
      'Provenance',
      'Destination',
      'Date arrivée estimée',
      'Date arrivée réelle',
      'Date départ estimée',
      'Date départ réelle',
      'Date appareillage',
      'État',
      'Poste',
      'Longueur (m)',
      'Largeur (m)',
      'Profondeur (m)',
    ];

    const csvContent = [
      headers.join(','),
      ...data.map(navire => [
        navire.num_escale,
        `"${navire.nom_navire}"`,
        navire.provenance || '',
        navire.destination || '',
        navire.date_arrivee_estimee || '',
        navire.date_arrivee_reelle || '',
        navire.date_depart_estimee || '',
        navire.date_depart_reelle || '',
        navire.date_appareillage || '',
        navire.etat_navire,
        navire.id_poste || '',
        navire.longueur_navire_en_m || '',
        navire.largeur_navire_en_m || '',
        navire.profondeur_navire_en_m || '',
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `historique_navires_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Formatage des dates
  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    try {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  // Couleurs des badges d'état
  const getEtatBadgeStyle = (etat: string) => {
    switch (etat) {
      case 'A QUAI': return { background: '#dcfce7', color: '#166534', border: '#bbf7d0' };
      case 'APPAREILLAGE': return { background: '#fef3c7', color: '#92400e', border: '#fde68a' };
      case 'EN RADE': return { background: '#dbeafe', color: '#1e40af', border: '#bfdbfe' };
      case 'PRÉVU': return { background: '#fecaca', color: '#991b1b', border: '#fca5a5' };
      default: return { background: '#f3f4f6', color: '#374151', border: '#d1d5db' };
    }
  };

  return (
    <div id="section-historique" className={styles.historiqueSection}>
      <h2 className={styles.sectionTitle}>
        <History className={styles.sectionIcon} />
        Historique des navires
      </h2>
      
      {/* Filtres */}
      <div className={styles.filtersContainer}>
        <div className={styles.filterGroup}>
          <div className={styles.searchContainer}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Rechercher par nom ou numéro d'escale..."
              value={filters.q}
              onChange={(e) => setFilters(prev => ({ ...prev, q: e.target.value }))}
              className={styles.searchInput}
            />
          </div>
          
          <select
            value={filters.etat}
            onChange={(e) => setFilters(prev => ({ ...prev, etat: e.target.value }))}
            className={styles.selectInput}
          >
            <option value="">Tous les états</option>
            <option value="A QUAI">A QUAI</option>
            <option value="APPAREILLAGE">APPAREILLAGE</option>
            <option value="EN RADE">EN RADE</option>
            <option value="PRÉVU">PRÉVU</option>
          </select>
        </div>
        
        <button 
          onClick={exportCSV} 
          disabled={!data.length}
          className={styles.exportButton}
        >
          <Download size={16} />
          Exporter CSV
        </button>
      </div>

      {/* Table */}
      <div className={styles.tableContainer}>
        {loading ? (
          <div className={styles.loadingContainer}>
            <Loader2 size={24} className={styles.spinner} />
            <span>Chargement...</span>
          </div>
        ) : error ? (
          <div className={styles.errorContainer}>
            {error}
          </div>
        ) : !data.length ? (
          <div className={styles.emptyContainer}>
            Aucun navire trouvé
          </div>
        ) : (
          <>
            <table className={styles.historiqueTable}>
              <thead>
                <tr>
                  <th>Num Escale</th>
                  <th>Nom Navire</th>
                  <th>Poste</th>
                  <th>Arrivée</th>
                  <th>Départ</th>
                  <th>État</th>
                </tr>
              </thead>
              <tbody>
                {data.map((navire) => (
                  <tr key={navire.num_escale}>
                    <td className={styles.escaleCell}>
                      {navire.num_escale}
                    </td>
                    <td className={styles.navireCell}>
                      {navire.nom_navire}
                    </td>
                    <td>
                      {navire.id_poste ? (
                        <span className={styles.posteBadge}>
                          {navire.id_poste}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className={styles.dateCell}>
                      {formatDate(navire.date_arrivee_reelle || navire.date_arrivee_estimee)}
                    </td>
                    <td className={styles.dateCell}>
                      {formatDate(navire.date_depart_reelle || navire.date_depart_estimee)}
                    </td>
                    <td>
                      <span 
                        className={styles.etatBadge}
                        style={getEtatBadgeStyle(navire.etat_navire)}
                      >
                        {navire.etat_navire}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {total > filters.pageSize && (
              <div className={styles.paginationContainer}>
                <div className={styles.paginationInfo}>
                  {((filters.page - 1) * filters.pageSize) + 1} - {Math.min(filters.page * filters.pageSize, total)} sur {total} résultats
                </div>
                <div className={styles.paginationButtons}>
                  <button
                    onClick={() => goToPage(filters.page - 1)}
                    disabled={filters.page <= 1}
                    className={styles.paginationButton}
                  >
                    Précédent
                  </button>
                  <span className={styles.pageInfo}>
                    Page {filters.page}
                  </span>
                  <button
                    onClick={() => goToPage(filters.page + 1)}
                    disabled={filters.page * filters.pageSize >= total}
                    className={styles.paginationButton}
                  >
                    Suivant
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
