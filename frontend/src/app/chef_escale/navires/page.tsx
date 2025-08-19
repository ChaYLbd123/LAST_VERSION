'use client';

import React from 'react';
import { Ship } from 'lucide-react';
import NaviresPrevisionnelsTable from '../components/NaviresPrevisionnelsTable';
import styles from '../chef-escale-enhanced.module.css';

export default function NaviresPage() {
  return (
    <div className={styles.pageWrap}>
      {/* Header de la page */}
      <div className={styles.pageHeader}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <h1 className={styles.pageTitle}>
              <Ship className={styles.pageTitleIcon} />
              Navires Prévisionnels
            </h1>
            <p className={styles.pageSubtitle}>
              Données scraper de l'ANP - Suivi des navires prévus
            </p>
          </div>
        </div>
      </div>

      {/* Table des navires prévisionnels */}
      <NaviresPrevisionnelsTable />
    </div>
  );
}
