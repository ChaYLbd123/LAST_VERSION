import React, { useState } from 'react';
import { Search, Filter, X } from 'lucide-react';
import styles from '../chef-escale-enhanced.module.css';

interface EnhancedFiltersProps {
  filtrePoste: string;
  searchTerm: string;
  onFiltrePosteChange: (value: string) => void;
  onSearchTermChange: (value: string) => void;
  onReset: () => void;
  postes: string[];
  totalNavires: number;
  naviresFiltres: number;
}

export const EnhancedFilters: React.FC<EnhancedFiltersProps> = ({
  filtrePoste,
  searchTerm,
  onFiltrePosteChange,
  onSearchTermChange,
  onReset,
  postes,
  totalNavires,
  naviresFiltres
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const hasActiveFilters = filtrePoste !== "Tous" || searchTerm !== "";

  return (
    <div className={styles['filters-container']}>
      <div className={styles['filters-header']}>
        <div className={styles['filters-title']}>
          <Filter size={20} />
          <h3>Filtres</h3>
          {hasActiveFilters && (
            <span className={styles['active-filters-badge']}>
              {naviresFiltres} / {totalNavires}
            </span>
          )}
        </div>
        
        <div className={styles['filters-actions']}>
          {hasActiveFilters && (
            <button
              onClick={onReset}
              className={styles['reset-filters-button']}
            >
              <X size={16} />
              Réinitialiser
            </button>
          )}
          
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`${styles['expand-filters-button']} ${isExpanded ? styles['expanded'] : ''}`}
            title={isExpanded ? "Réduire les filtres" : "Développer les filtres"}
          >
            <Filter size={16} />
          </button>
        </div>
      </div>

      <div className={`${styles['filters-content']} ${isExpanded ? styles['expanded'] : ''}`}>
        <div className={styles['filters-grid']}>
          <div className={styles['filter-group']}>
            <label className={styles['filter-label']}>
              <Search size={16} />
              Recherche
            </label>
            <div className={styles['search-input-container']}>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchTermChange(e.target.value)}
                placeholder="Rechercher par nom ou numéro d'escale..."
                className={styles['search-input']}
              />
              {searchTerm && (
                <button
                  onClick={() => onSearchTermChange("")}
                  className={styles['clear-search-button']}
                  title="Effacer la recherche"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          <div className={styles['filter-group']}>
            <label className={styles['filter-label']}>
              <Filter size={16} />
              Poste d'accostage
            </label>
            <select
              value={filtrePoste}
              onChange={(e) => onFiltrePosteChange(e.target.value)}
              className={styles['filter-select']}
            >
              <option value="Tous">Tous les postes</option>
              {postes.map((poste) => (
                <option key={poste} value={poste}>
                  Poste {poste}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {hasActiveFilters && (
        <div className={styles['active-filters-indicator']}>
          <div className={styles['active-filters-content']}>
            <span>Filtres actifs :</span>
            {filtrePoste !== "Tous" && (
              <span className={styles['active-filter-tag']}>
                Poste {filtrePoste}
              </span>
            )}
            {searchTerm && (
              <span className={styles['active-filter-tag']}>
                "{searchTerm}"
              </span>
            )}
          </div>
          
          <button
            onClick={onReset}
            className={styles['clear-all-filters-button']}
          >
            <X size={14} />
            Tout effacer
          </button>
        </div>
      )}

      {hasActiveFilters && (
        <div className={styles['search-results']}>
          <div className={styles['results-summary']}>
            <span>
              {naviresFiltres} résultat{naviresFiltres > 1 ? 's' : ''} trouvé{naviresFiltres > 1 ? 's' : ''} 
              sur {totalNavires} navire{totalNavires > 1 ? 's' : ''}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
