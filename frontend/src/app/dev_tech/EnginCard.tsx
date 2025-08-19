import React from "react";
import styles from "./dev-tech.module.css";

export type Engin = {
  code_engin: string;
  famille_engin: string;
  capacite_max: number;
  etat_engin: "disponible" | "en maintenance" | "affecté";
};

type Props = {
  engin: Engin;
};

export default function EnginCard({ engin }: Props) {
  // Déterminer la classe CSS en fonction de l'état de l'engin
  const getEnginCardClass = () => {
    const baseClass = styles.enginCard;
    let stateClass = '';
    
    switch (engin.etat_engin) {
      case 'disponible':
        stateClass = styles.enginCardDisponible;
        break;
      case 'en maintenance':
        stateClass = styles.enginCardEnMaintenance;
        break;
      case 'affecté':
        stateClass = styles.enginCardAffecte;
        break;
      default:
        break;
    }
    
    return `${baseClass} ${stateClass}`.trim();
  };

  return (
    <div className={getEnginCardClass()}>
      <div className={styles.enginCardTitle}>{engin.code_engin}</div>
      <div className={styles.enginCardFamille}>{engin.famille_engin}</div>
      <div className={styles.enginCardCapacite}>
        Capacité max : {engin.capacite_max}
      </div>
    </div>
  );
} 