"use client";
import React, { useState, createContext, useContext } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { FaArrowLeft, FaHome, FaList, FaRobot, FaCog, FaBars, FaTimes, FaUsers, FaTractor, FaClipboardList, FaShip, FaCalendarAlt } from "react-icons/fa";
import Header from "../Header";
import Footer from "../Footer";
import styles from "./affectations.module.css";

// Contexte local pour la navigation des affectations
interface AffectationsNavigationContextType {
  activeSection: string;
  setActiveSection: (section: string) => void;
}

const AffectationsNavigationContext = createContext<AffectationsNavigationContextType | undefined>(undefined);

export const useAffectationsNavigation = () => {
  const context = useContext(AffectationsNavigationContext);
  if (!context) {
    throw new Error('useAffectationsNavigation must be used within AffectationsLayout');
  }
  return context;
};

// Sidebar simplifiée pour les affectations
const AffectationsSidebar: React.FC<{ isOpen: boolean; onToggle: () => void }> = ({ isOpen, onToggle }) => {
  const router = useRouter();
  
  const menuItems = [
    {
      key: "accueil",
      icon: <FaUsers />,
      title: "Accueil Chef d'Escale",
      description: "Résumé global",
      path: "/chef_escale"
    },
    {
      key: "engins",
      icon: <FaTractor />,
      title: "Engins",
      description: "Consulter les engins",
      path: "/chef_escale"
    },
    {
      key: "absences",
      icon: <FaClipboardList />,
      title: "Formulaire d'absence",
      description: "Soumettre une absence",
      path: "/chef_escale"
    },
    {
      key: "navires",
      icon: <FaShip />,
      title: "Navires Prévisionnels",
      description: "Gestion des navires",
      path: "/chef_escale"
    },
    {
              key: "postes-accostage",
      icon: <FaShip />,
      title: "Poste d'accostage (À quai)",
      description: "Navires à quai",
      path: "/chef_escale"
    },
    {
      key: "affectations",
      icon: <FaCalendarAlt />,
      title: "Affectations",
      description: "Planifier les affectations",
      path: "/chef_escale/affectations"
    }
  ];

  const handleNavigation = (item: any) => {
    if (item.path === "/chef_escale") {
      // Pour les sections principales, naviguer vers la page principale avec la section active
      router.push(`/chef_escale?section=${item.key}`);
    } else {
      // Pour les affectations, naviguer directement
      router.push(item.path);
    }
    onToggle();
  };

  return (
    <>
      {/* Bouton toggle toujours visible */}
      <button 
        className={styles.alwaysVisibleToggle}
        onClick={onToggle}
        aria-label={isOpen ? "Fermer la sidebar" : "Ouvrir la sidebar"}
      >
        {isOpen ? <FaTimes /> : <FaBars />}
      </button>

      {/* Overlay */}
      <div 
        className={`${styles.overlay} ${isOpen ? styles.visible : ''}`}
        onClick={onToggle}
      />
      
      {/* Sidebar */}
      <div className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}>
        <div className={styles.sidebarHeader}>
          <h2 className={styles.sidebarTitle}>
            <span style={{ color: '#005baa', fontWeight: 700 }}>Chef d'Escale</span> - Navigation
          </h2>
          <p className={styles.sidebarSubtitle}>
            Accès rapide aux fonctionnalités
          </p>
        </div>
        
        <nav className={styles.navigation}>
          {menuItems.map((item) => (
            <div
              key={item.key}
              className={styles.navItem}
              style={{ cursor: 'pointer' }}
              onClick={() => handleNavigation(item)}
            >
              <div className={styles.navIcon}>{item.icon}</div>
              <div className={styles.navContent}>
                <h3 className={styles.navTitle}>{item.title}</h3>
                <p className={styles.navDescription}>{item.description}</p>
              </div>
            </div>
          ))}
        </nav>
        
        <div className={styles.sidebarFooter}>
          <div className={styles.footerText}>
            <span style={{ color: '#005baa', fontWeight: 600 }}>Marsa Maroc</span>
            <br />
            <span style={{ fontSize: '0.8rem', color: '#b0b8c1' }}>
              Gestion portuaire
            </span>
          </div>
        </div>
      </div>
    </>
  );
};

interface AffectationsLayoutProps {
  children: React.ReactNode;
}

const AffectationsLayout: React.FC<AffectationsLayoutProps> = ({ children }) => {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("accueil");
  
  const isHome = pathname === "/chef_escale/affectations";
  const isManuelle = pathname === "/chef_escale/affectations/manuelle";
  const isAutomatique = pathname === "/chef_escale/affectations/automatique";
  const isGestion = pathname === "/chef_escale/affectations/gestion";

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleNavigation = () => {
    setSidebarOpen(false);
  };

  return (
    <AffectationsNavigationContext.Provider value={{ activeSection, setActiveSection }}>
      <div className={styles.layout}>
        <Header />
        
        <AffectationsSidebar 
          isOpen={sidebarOpen} 
          onToggle={toggleSidebar}
        />
        
        <main 
          className={`${styles.mainContent} ${sidebarOpen ? styles.shifted : ''}`}
          onClick={handleNavigation}
        >
          <div className={styles.contentWrapper}>
            <div className={styles.layoutContainer}>
              {/* Navigation interne - toujours visible */}
              <div className={styles.internalNav}>
                {!isHome && (
                  <Link href="/chef_escale/affectations" className={styles.navLink}>
                    <FaArrowLeft /> Retour à l'accueil
                  </Link>
                )}
                
                <div className={styles.navTabs}>
                  <Link 
                    href="/chef_escale/affectations" 
                    className={`${styles.navTab} ${isHome ? styles.active : ''}`}
                  >
                    <FaHome /> Accueil
                  </Link>
                  <Link 
                    href="/chef_escale/affectations/manuelle" 
                    className={`${styles.navTab} ${isManuelle ? styles.active : ''}`}
                  >
                    <FaList /> Manuelle
                  </Link>
                  <Link 
                    href="/chef_escale/affectations/automatique" 
                    className={`${styles.navTab} ${isAutomatique ? styles.active : ''}`}
                  >
                    <FaRobot /> Automatique
                  </Link>
                  <Link 
                    href="/chef_escale/affectations/gestion" 
                    className={`${styles.navTab} ${isGestion ? styles.active : ''}`}
                  >
                    <FaCog /> Gestion
                  </Link>
                </div>
              </div>
              
              {children}
            </div>
          </div>
        </main>
        
        <Footer />
      </div>
    </AffectationsNavigationContext.Provider>
  );
};

export default AffectationsLayout;
