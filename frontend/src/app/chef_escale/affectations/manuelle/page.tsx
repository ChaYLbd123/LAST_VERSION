"use client";
import React from "react";
import Link from "next/link";
import { FaArrowLeft, FaHandshake } from "react-icons/fa";
import styles from "./manuelle.module.css";

const AffectationManuellePage = () => {
  return (
    <div className={styles.container}>
      {/* Bouton retour */}
      <div className={styles.backButton}>
        <Link href="/chef_escale/affectations" className={styles.backLink}>
          <FaArrowLeft />
          <span>Retour aux affectations</span>
        </Link>
      </div>

      {/* Contenu principal */}
      <div className={styles.content}>
        <div className={styles.iconContainer}>
          <FaHandshake className={styles.mainIcon} />
        </div>
        
        <h1 className={styles.title}>Affectation manuelle</h1>
        
        <p className={styles.description}>
          Cette page permettra de créer et gérer manuellement les affectations d'équipes et d'engins.
        </p>
        
        <div className={styles.features}>
          <div className={styles.feature}>
            <h3>Fonctionnalités à venir</h3>
            <ul>
              <li>Sélection manuelle des équipes</li>
              <li>Assignation des engins</li>
              <li>Planification des horaires</li>
              <li>Gestion des contraintes</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AffectationManuellePage;
