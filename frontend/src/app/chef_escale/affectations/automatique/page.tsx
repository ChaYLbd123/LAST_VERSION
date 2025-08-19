"use client";
import React from "react";
import Link from "next/link";
import { FaArrowLeft, FaRobot } from "react-icons/fa";
import styles from "./automatique.module.css";

const AffectationAutomatiquePage = () => {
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
          <FaRobot className={styles.mainIcon} />
        </div>
        
        <h1 className={styles.title}>Affectation automatique</h1>
        
        <p className={styles.description}>
          Cette page permettra de générer automatiquement les affectations d'équipes et d'engins en utilisant des algorithmes intelligents.
        </p>
        
        <div className={styles.features}>
          <div className={styles.feature}>
            <h3>Fonctionnalités à venir</h3>
            <ul>
              <li>Algorithme d'optimisation des affectations</li>
              <li>Gestion automatique des contraintes</li>
              <li>Équilibrage des charges de travail</li>
              <li>Suggestions d'amélioration</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AffectationAutomatiquePage;
