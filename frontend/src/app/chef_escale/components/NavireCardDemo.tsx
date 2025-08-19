import React from 'react';
import NavireCard from './NavireCard';
import styles from '../chef-escale-enhanced.module.css';

// Données d'exemple pour tester le composant
const naviresExemple = [
  {
    id: 1,
    numero_escale: "2024-001",
    nom_navire: "MSC Oscar - Un très long nom de navire pour tester la troncature",
    poste_accostage: "12",
    date_arrivee_estimee: "2024-01-15T08:00:00Z",
    date_arrivee_reelle: "2024-01-15T08:30:00Z",
    date_depart_estimee: "2024-01-17T16:00:00Z",
    date_depart_reelle: null,
    etat_navire: "A QUAI"
  },
  {
    id: 2,
    numero_escale: "2024-002",
    nom_navire: "CMA CGM Marco Polo",
    poste_accostage: "13",
    date_arrivee_estimee: "2024-01-16T10:00:00Z",
    date_arrivee_reelle: null,
    date_depart_estimee: "2024-01-18T14:00:00Z",
    date_depart_reelle: null,
    etat_navire: "EN RADE"
  },
  {
    id: 3,
    numero_escale: "2024-003",
    nom_navire: "Ever Given",
    poste_accostage: "14",
    date_arrivee_estimee: "2024-01-14T06:00:00Z",
    date_arrivee_reelle: "2024-01-14T06:15:00Z",
    date_depart_estimee: "2024-01-16T20:00:00Z",
    date_depart_reelle: "2024-01-16T20:30:00Z",
    etat_navire: "APPAREILLAGE"
  },
  {
    id: 4,
    numero_escale: "2024-004",
    nom_navire: "Maersk Sealand",
    poste_accostage: null,
    date_arrivee_estimee: "2024-01-20T12:00:00Z",
    date_arrivee_reelle: null,
    date_depart_estimee: "2024-01-22T18:00:00Z",
    date_depart_reelle: null,
    etat_navire: "PRÉVU"
  }
];

export const NavireCardDemo: React.FC = () => {
  const handleEdit = (navire: any) => {
    console.log('Modifier navire:', navire);
    alert(`Modification du navire ${navire.nom_navire}`);
  };

  const handleAppareiller = (navireId: number) => {
    console.log('Appareiller navire ID:', navireId);
    alert(`Appareillage du navire ID ${navireId}`);
  };

  const handleDupliquer = (navire: any) => {
    console.log('Dupliquer navire:', navire);
    alert(`Duplication du navire ${navire.nom_navire}`);
  };

  return (
    <div className={styles['demo-container']}>
      <h2 className={styles['demo-title']}>Démonstration NavireCard Harmonisé</h2>
      <p className={styles['demo-description']}>
        Test des cartes de navires avec différents états et données
      </p>
      
      <div className={styles['navire-cards-grid']}>
        {naviresExemple.map((navire) => (
          <NavireCard
            key={navire.id}
            navire={navire}
            onEdit={handleEdit}
            onAppareiller={handleAppareiller}
            onDupliquer={handleDupliquer}
          />
        ))}
      </div>
    </div>
  );
};
