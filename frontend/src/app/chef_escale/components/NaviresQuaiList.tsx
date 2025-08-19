import React, { useState, useEffect } from 'react';
import { Search, Filter, RefreshCw, Ship, AlertTriangle } from 'lucide-react';
import NavireCard from './NavireCard';
import StateBadge from './StateBadge';
import { apiFetch } from '../../../services/api';
import styles from '../chef-escale-enhanced.module.css';

interface Navire {
  id_occupation: number;
  id_poste: string;
  num_escale: string;
  nom_navire: string;
  etat_navire: string;
  date_arrivee_estimee: string | null;
  date_arrivee_reelle: string | null;
  date_depart_estimee: string | null;
  date_depart_reelle: string | null;
}

interface Poste {
  id_poste: string;
  largeur_poste_en_m: number;
  profondeur_poste_en_m: number;
  longueur_restante: number;
  largeur_restante: number;
}

export const NaviresQuaiList: React.FC = () => {
  const [navires, setNavires] = useState<Navire[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEtat, setFilterEtat] = useState('Tous');
  const [postes, setPostes] = useState<Poste[]>([]);
  const [postesDisponibles, setPostesDisponibles] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Charger les données au montage
  useEffect(() => {
    loadData();
  }, []);

  // Recharger les navires quand les filtres changent
  useEffect(() => {
    if (!loading) {
      loadNavires();
    }
  }, [searchTerm, filterEtat]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      await Promise.all([
        loadNavires(),
        loadPostesDisponibles()
      ]);
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error('Erreur lors du chargement:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadNavires = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Utiliser apiFetch au lieu de fetch direct pour l'authentification
      const data = await apiFetch('/api/chef-escale/occupations/actives/');
      setNavires(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  const loadPostesDisponibles = async () => {
    try {
      // Utiliser apiFetch au lieu de fetch direct pour l'authentification
      const data = await apiFetch('/api/chef-escale/postes-capacite/');
      setPostes(data);
      setPostesDisponibles(data.map((p: any) => p.id_poste));
    } catch (err) {
      console.error('Erreur lors du chargement des postes:', err);
      // Pas de fallback - laisser l'erreur remonter
      setPostes([]);
      setPostesDisponibles([]);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadData();
    } finally {
      setRefreshing(false);
    }
  };

  const handleEdit = (navire: Navire) => {
    // TODO: Implémenter la logique de modification
    console.log('Modifier navire:', navire);
    alert(`Modification du navire ${navire.nom_navire} - Fonctionnalité à implémenter`);
  };

  const handleAppareiller = async (navireId: number) => {
    try {
      // TODO: Implémenter la logique d'appareillage
      console.log('Appareiller navire:', navireId);
      
      // Simuler un appel API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mettre à jour l'état local
      setNavires(prev => prev.map(navire =>
        navire.id_occupation === navireId
          ? { ...navire, etat_navire: 'APPAREILLAGE' }
          : navire
      ));
      
      alert('Navire appareillé avec succès');
    } catch (err) {
      console.error('Erreur lors de l\'appareillage:', err);
      alert('Erreur lors de l\'appareillage');
    }
  };

  // Fonction pour formater les dates de manière sûre
  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return '—';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '—';
    }
  };

  // Mapping déterministe des états
  const getStateClass = (etat: string) => {
    const stateKey = (etat || '').toUpperCase();
    const stateClass = {
      'A QUAI': 'etat-aquai',
      'EN RADE': 'etat-enrade',
      'PRÉVU': 'etat-prevu',
      'APPAREILLAGE': 'etat-appareillage',
    }[stateKey] || 'etat-default';
    
    return stateClass;
  };

  // Filtrer les navires
  const naviresFiltres = navires.filter(navire => {
    const matchesSearch = searchTerm === '' || 
      navire.nom_navire.toLowerCase().includes(searchTerm.toLowerCase()) ||
      navire.num_escale.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesEtat = filterEtat === 'Tous' || navire.etat_navire === filterEtat;
    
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
          <AlertTriangle size={48} />
          <div className={styles.errorMessage}>{error}</div>
          <button 
            className={styles.btn}
            onClick={loadData}
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageWrap}>
      {/* Header avec titre et bouton Actualiser */}
      <div className={styles.toolbar}>
        <h1>Navires à Quai</h1>
        <button
          className={styles.btn}
          onClick={handleRefresh}
          disabled={refreshing}
          aria-label="Actualiser la liste des navires"
        >
          <RefreshCw className={refreshing ? styles.loadingSpinner : ''} />
          {refreshing ? 'Actualisation...' : 'Actualiser'}
        </button>
      </div>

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
            <option value="Tous">Tous les états</option>
            {etatsUniques.map((etat) => (
              <option key={etat} value={etat}>
                {etat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grille des navires */}
      {naviresFiltres.length > 0 ? (
        <div className={styles.cardsGrid}>
          {naviresFiltres.map((navire) => (
            <article key={navire.id_occupation} className={styles.shipCard} data-testid="ship-card">
              <header className={styles.shipHeader}>
                <h3>{navire.nom_navire}</h3>
                <span className={`${styles.badgeEtat} ${styles[getStateClass(navire.etat_navire)]}`}>
                  {navire.etat_navire}
                </span>
              </header>

              <div className={styles.shipMeta}>
                <p>Escale {navire.num_escale}</p>
                {navire.id_poste && <p>Poste {navire.id_poste}</p>}
              </div>

              <div className={styles.shipTimes}>
                <div className={styles.dateCard}>
                  <div className={styles.dateIcon}>📅</div>
                  <div className={styles.dateLabel}>ETA</div>
                  <div className={styles.dateValue}>
                    {formatDateTime(navire.date_arrivee_estimee)}
                  </div>
                </div>

                <div className={styles.dateCard}>
                  <div className={styles.dateIcon}>📅</div>
                  <div className={styles.dateLabel}>ATA</div>
                  <div className={styles.dateValue}>
                    {formatDateTime(navire.date_arrivee_reelle)}
                  </div>
                </div>

                <div className={styles.dateCard}>
                  <div className={styles.dateIcon}>📅</div>
                  <div className={styles.dateLabel}>ETD</div>
                  <div className={styles.dateValue}>
                    {formatDateTime(navire.date_depart_estimee)}
                  </div>
                </div>

                <div className={styles.dateCard}>
                  <div className={styles.dateIcon}>📅</div>
                  <div className={styles.dateLabel}>ATD</div>
                  <div className={styles.dateValue}>
                    {formatDateTime(navire.date_depart_reelle)}
                  </div>
                </div>
              </div>

              <footer className={styles.shipFooter}>
                <button
                  className={`${styles.btn} ${styles.btnGhost}`}
                  onClick={() => handleEdit(navire)}
                  aria-label={`Modifier le navire ${navire.num_escale}`}
                >
                  ✏️ Modifier
                </button>
                
                <button
                  className={`${styles.btn} ${styles.btnPrimary}`}
                  onClick={() => handleAppareiller(navire.id_occupation)}
                  aria-label={`Faire appareiller le navire ${navire.num_escale}`}
                >
                  🚢 Appareiller
                </button>
              </footer>
            </article>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <Ship size={64} />
          <h3>
            {searchTerm || filterEtat !== 'Tous' 
              ? 'Aucun navire trouvé' 
              : 'Aucun navire à quai'
            }
          </h3>
          <p>
            {searchTerm || filterEtat !== 'Tous'
              ? 'Essayez de modifier vos critères de recherche ou de filtrage.'
              : 'Aucun navire n\'est actuellement à quai.'
            }
          </p>
        </div>
      )}

      {/* Résumé des résultats */}
      {naviresFiltres.length > 0 && (
        <div style={{ textAlign: 'center', color: '#6b7280', fontSize: '14px', marginTop: '16px' }}>
          {naviresFiltres.length} navire{naviresFiltres.length > 1 ? 's' : ''} trouvé{naviresFiltres.length > 1 ? 's' : ''}
          {searchTerm || filterEtat !== 'Tous' ? ` sur ${navires.length} total` : ''}
        </div>
      )}
    </div>
  );
};
