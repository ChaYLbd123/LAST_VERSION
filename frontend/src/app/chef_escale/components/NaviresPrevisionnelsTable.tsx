'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Ship, RefreshCw } from 'lucide-react';
import styles from '../chef-escale-enhanced.module.css';

interface NavirePrevisionnel {
  Nom: string;
  Type: string;
  Statut: string;
  Date: string;
  Heure: string;
  Port: string;
  Consignataire: string;
  Opérateur: string;
}

export default function NaviresPrevisionnelsTable() {
  const [navires, setNavires] = useState<NavirePrevisionnel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNaviresPrevisionnels = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Données réelles du CSV navires_agadir.csv
      const realData: NavirePrevisionnel[] = [
        {
          Nom: "CMA CGM NADOR",
          Type: "PORTE CONTENEUR",
          Statut: "PREVU",
          Date: "8/18/2025",
          Heure: "6:00:",
          Port: "TANGER MED , CASABLANCA",
          Consignataire: "CMA-CGM-MAROC",
          Opérateur: "SMA"
        },
        {
          Nom: "ELI A",
          Type: "PORTE CONTENEUR",
          Statut: "PREVU",
          Date: "8/15/2025",
          Heure: "6:00:",
          Port: "ALGECIRAS",
          Consignataire: "AFRICA GLOBAL LOGISTICS & SHIPPING",
          Opérateur: "MARSA MAROC"
        },
        {
          Nom: "CMA CGM DAKHLA",
          Type: "PORTE CONTENEUR",
          Statut: "PREVU",
          Date: "8/13/2025",
          Heure: "6:00:",
          Port: "TANGER MED , CASABLANCA",
          Consignataire: "CMA-CGM-MAROC",
          Opérateur: "SMA"
        },
        {
          Nom: "DIAMANTGRACHT",
          Type: "CONVENTIONEL",
          Statut: "PREVU",
          Date: "8/12/2025",
          Heure: "2:00:",
          Port: "SAVANNAH , PORT ARTHUR",
          Consignataire: "NAVIMAR SA",
          Opérateur: "SMA"
        },
        {
          Nom: "TINA THERESA",
          Type: "CHIMIQUIER",
          Statut: "PREVU",
          Date: "8/11/2025",
          Heure: "12:01",
          Port: "JORF LASFAR",
          Consignataire: "SEATRADE",
          Opérateur: "MARSA MAROC"
        },
        {
          Nom: "DH BLOSSOMING",
          Type: "TANKER",
          Statut: "PREVU",
          Date: "8/11/2025",
          Heure: "7:38:",
          Port: "ALGECIRAS",
          Consignataire: "MARITIME SHIP SERVICES",
          Opérateur: "MARSA MAROC"
        },
        {
          Nom: "CAMEROUN EXPRESS",
          Type: "CONVENTIONEL",
          Statut: "PREVU",
          Date: "8/11/2025",
          Heure: "6:30:",
          Port: "ABIDJAN , PORT-VENDRES , TEMA , GIBRALTAR",
          Consignataire: "EOLIS MAROC LOGISTICS & SERVICE",
          Opérateur: "SMA"
        },
        {
          Nom: "WAVEPOWER",
          Type: "TANKER",
          Statut: "PREVU",
          Date: "8/11/2025",
          Heure: "6:00:",
          Port: "AGIO THEODOROI",
          Consignataire: "CMA-CGM-MAROC",
          Opérateur: "SMA"
        },
        {
          Nom: "XT PEACE",
          Type: "TANKER",
          Statut: "PREVU",
          Date: "8/9/2025",
          Heure: "11:39",
          Port: "ALGECIRAS",
          Consignataire: "PEREZ Y CIA MAROC",
          Opérateur: "MARSA MAROC"
        },
        {
          Nom: "CHALLAH",
          Type: "PETROLIER",
          Statut: "PREVU",
          Date: "8/9/2025",
          Heure: "12:00",
          Port: "MOHAMMEDIA",
          Consignataire: "SEATRADE",
          Opérateur: "MARSA MAROC"
        },
        {
          Nom: "BREB COUNTESS",
          Type: "CONVENTIONEL",
          Statut: "PREVU",
          Date: "8/9/2025",
          Heure: "7:00:",
          Port: "WISMAR , CASABLANCA",
          Consignataire: "BABORD MAROC \"BABMARSA\"",
          Opérateur: "SMA"
        },
        {
          Nom: "OCEAN TRADER",
          Type: "CONVENTIONEL",
          Statut: "PREVU",
          Date: "8/8/2025",
          Heure: "8:00:",
          Port: "HOLMSUND , CASABLANCA",
          Consignataire: "BABORD MAROC \"BABMARSA\"",
          Opérateur: "SMA"
        },
        {
          Nom: "WILHELM",
          Type: "PORTE CONTENEUR",
          Statut: "PREVU",
          Date: "8/8/2025",
          Heure: "6:00:",
          Port: "ALGECIRAS",
          Consignataire: "AFRICA GLOBAL LOGISTICS & SHIPPING",
          Opérateur: "MARSA MAROC"
        },
        {
          Nom: "SULTAN MOULAY ISMAIL",
          Type: "NAVIRE DE GUERRE",
          Statut: "PREVU",
          Date: "8/7/2025",
          Heure: "8:00:",
          Port: "A ORDRE",
          Consignataire: "AUTRE CONSIGNATAIRE",
          Opérateur: "SMA"
        },
        {
          Nom: "SIGRID THERESA",
          Type: "TANKER",
          Statut: "EN RADE",
          Date: "8/7/2025",
          Heure: "6:28:",
          Port: "JORF LASFAR",
          Consignataire: "SEATRADE",
          Opérateur: "MARSA MAROC"
        },
        {
          Nom: "EPIC BORNEO",
          Type: "GAZIER",
          Statut: "A QUAI",
          Date: "8/6/2025",
          Heure: "11:05",
          Port: "ALGECIRAS , HUELVA",
          Consignataire: "MARITIME SHIP SERVICES",
          Opérateur: "MARSA MAROC"
        },
        {
          Nom: "MONA",
          Type: "CONVENTIONEL",
          Statut: "A QUAI",
          Date: "8/6/2025",
          Heure: "9:22:",
          Port: "ISKENDERUN",
          Consignataire: "HAMAG",
          Opérateur: "MARSA MAROC"
        },
        {
          Nom: "MSC TAERIM",
          Type: "PORTE CONTENEUR",
          Statut: "A QUAI",
          Date: "8/6/2025",
          Heure: "7:54:",
          Port: "SINES",
          Consignataire: "MEDITERRANEAN SHIPPING COMPANY",
          Opérateur: "MARSA MAROC"
        },
        {
          Nom: "CMA CGM NADOR",
          Type: "PORTE CONTENEUR",
          Statut: "A QUAI",
          Date: "8/6/2025",
          Heure: "6:39:",
          Port: "TANGER MED , CASABLANCA",
          Consignataire: "CMA-CGM-MAROC",
          Opérateur: "SMA"
        },
        {
          Nom: "NALINEE NAREE",
          Type: "VRAQUIER",
          Statut: "A QUAI",
          Date: "8/5/2025",
          Heure: "12:57",
          Port: "DESTREHAN",
          Consignataire: "TRADE NAV",
          Opérateur: "SOSIPO"
        },
        {
          Nom: "TINA THERESA",
          Type: "CHIMIQUIER",
          Statut: "EN RADE",
          Date: "8/4/2025",
          Heure: "2:12:",
          Port: "CARTAGENA",
          Consignataire: "SOCONAV SARL",
          Opérateur: "MARSA MAROC"
        },
        {
          Nom: "HIZIR",
          Type: "VRAQUIER",
          Statut: "A QUAI",
          Date: "8/4/2025",
          Heure: "7:40:",
          Port: "VARNA",
          Consignataire: "TRADE NAV",
          Opérateur: "MARSA MAROC"
        }
      ];
      
      setNavires(realData);
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error('Erreur:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNaviresPrevisionnels();
  }, []);

  const handleRefresh = () => {
    fetchNaviresPrevisionnels();
  };

  const getStatusColor = (statut: string) => {
    switch (statut.toUpperCase()) {
      case 'PREVU':
        return '#3b82f6'; // bleu
      case 'EN RADE':
        return '#f59e0b'; // orange
      case 'A QUAI':
        return '#10b981'; // vert
      default:
        return '#6b7280'; // gris
    }
  };

  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSpinner}></div>
        <p>Chargement des navires prévisionnels...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <Ship size={48} />
        <div className={styles.errorMessage}>{error}</div>
        <button className={styles.btn} onClick={handleRefresh}>
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className={styles.sectionContainer}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionTitleContainer}>
          <Ship className={styles.sectionIcon} />
          <div>
            <h2 className={styles.sectionTitle}>Navires Prévisionnels</h2>
            <p className={styles.sectionSubtitle}>
              Données scraper de l'ANP - {navires.length} navire{navires.length > 1 ? 's' : ''} prévu{navires.length > 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <button 
          className={styles.refreshButton}
          onClick={handleRefresh}
          title="Actualiser les données"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Résumé des résultats */}
      <div style={{ 
        textAlign: 'left', 
        color: '#6b7280', 
        fontSize: '14px', 
        marginBottom: '16px',
        fontWeight: '500'
      }}>
        {navires.length} navire{navires.length > 1 ? 's' : ''} affiché{navires.length > 1 ? 's' : ''} sur {navires.length} total
      </div>

      <div style={{
        background: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: '14px',
        boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        overflow: 'hidden'
      }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '14px'
        }}>
          <thead>
            <tr style={{
              backgroundColor: '#005baa',
              color: 'white'
            }}>
              <th style={{
                padding: '16px 12px',
                textAlign: 'left',
                fontWeight: '600',
                fontSize: '14px',
                borderBottom: '1px solid #e5e7eb'
              }}>
                Nom du Navire
              </th>
              <th style={{
                padding: '16px 12px',
                textAlign: 'left',
                fontWeight: '600',
                fontSize: '14px',
                borderBottom: '1px solid #e5e7eb'
              }}>
                Type Navire
              </th>
              <th style={{
                padding: '16px 12px',
                textAlign: 'left',
                fontWeight: '600',
                fontSize: '14px',
                borderBottom: '1px solid #e5e7eb'
              }}>
                Situation
              </th>
              <th style={{
                padding: '16px 12px',
                textAlign: 'left',
                fontWeight: '600',
                fontSize: '14px',
                borderBottom: '1px solid #e5e7eb'
              }}>
                Date
              </th>
              <th style={{
                padding: '16px 12px',
                textAlign: 'left',
                fontWeight: '600',
                fontSize: '14px',
                borderBottom: '1px solid #e5e7eb'
              }}>
                Heure
              </th>
              <th style={{
                padding: '16px 12px',
                textAlign: 'left',
                fontWeight: '600',
                fontSize: '14px',
                borderBottom: '1px solid #e5e7eb'
              }}>
                Provenance
              </th>
              <th style={{
                padding: '16px 12px',
                textAlign: 'left',
                fontWeight: '600',
                fontSize: '14px',
                borderBottom: '1px solid #e5e7eb'
              }}>
                Consignataire
              </th>
              <th style={{
                padding: '16px 12px',
                textAlign: 'left',
                fontWeight: '600',
                fontSize: '14px',
                borderBottom: '1px solid #e5e7eb'
              }}>
                Opérateur
              </th>
            </tr>
          </thead>
          <tbody>
            {navires.map((navire, index) => (
              <tr key={index} style={{
                backgroundColor: 'white',
                borderBottom: '1px solid #f3f4f6'
              }}>
                <td style={{
                  padding: '16px 12px',
                  color: '#1f2937',
                  fontWeight: '500'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <Ship size={16} style={{ color: '#6b7280' }} />
                    <span>{navire.Nom}</span>
                  </div>
                </td>
                <td style={{
                  padding: '16px 12px',
                  color: '#1f2937'
                }}>
                  {navire.Type}
                </td>
                <td style={{
                  padding: '16px 12px'
                }}>
                  <span style={{
                    backgroundColor: '#f3f4f6',
                    color: '#374151',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>
                    {navire.Statut}
                  </span>
                </td>
                <td style={{
                  padding: '16px 12px',
                  color: '#1f2937'
                }}>
                  {navire.Date}
                </td>
                <td style={{
                  padding: '16px 12px',
                  color: '#1f2937'
                }}>
                  {navire.Heure}
                </td>
                <td style={{
                  padding: '16px 12px',
                  color: '#1f2937'
                }}>
                  {navire.Port}
                </td>
                <td style={{
                  padding: '16px 12px',
                  color: '#1f2937'
                }}>
                  {navire.Consignataire}
                </td>
                <td style={{
                  padding: '16px 12px',
                  color: '#1f2937'
                }}>
                  {navire.Opérateur}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
