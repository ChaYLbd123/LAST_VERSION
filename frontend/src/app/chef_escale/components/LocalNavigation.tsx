"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Anchor, Ship, History, ArrowUp } from 'lucide-react';
import styles from '../postes-accostage/postes-accostage.module.css';

interface LocalNavigationProps {
  postesCount: number;
  naviresCount: number;
  historiqueCount: number;
}

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  count: number;
}

export default function LocalNavigation({ postesCount, naviresCount, historiqueCount }: LocalNavigationProps) {
  const [activeSection, setActiveSection] = useState<string>('section-postes');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [activeButtonIndex, setActiveButtonIndex] = useState(0);
  const navRef = useRef<HTMLDivElement>(null);

  const navigationItems: NavigationItem[] = [
    {
      id: 'section-postes',
      label: 'Postes',
      icon: <Anchor size={18} />,
      count: postesCount
    },
    {
      id: 'section-a-quai',
      label: 'Navires à quai',
      icon: <Ship size={18} />,
      count: naviresCount
    },
    {
      id: 'section-historique',
      label: 'Historique',
      icon: <History size={18} />,
      count: historiqueCount
    }
  ];

  // Fonction de scroll smooth avec offset pour le header
  const scrollToSection = useCallback((sectionId: string, index: number) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const headerHeight = 80; // Hauteur approximative du header
      const elementPosition = element.offsetTop - headerHeight - 20; // 20px de marge
      
      // Animation du sélecteur actif
      setActiveButtonIndex(index);
      
      window.scrollTo({
        top: elementPosition,
        behavior: 'smooth'
      });
    }
  }, []);

  // Gestion du scroll pour le bouton "Haut de page"
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Intersection Observer pour détecter la section active
  useEffect(() => {
    const observerOptions = {
      rootMargin: '-20% 0px -70% 0px', // Section active quand elle est dans le viewport central
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.id;
          setActiveSection(sectionId);
          
          // Mettre à jour l'index du bouton actif pour l'animation
          const index = navigationItems.findIndex(item => item.id === sectionId);
          if (index !== -1) {
            setActiveButtonIndex(index);
          }
        }
      });
    }, observerOptions);

    // Observer toutes les sections
    navigationItems.forEach(item => {
      const element = document.getElementById(item.id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, [navigationItems]);

  // Scroll vers le haut de la page
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Calcul de la position du sélecteur actif
  const getSelectorStyle = () => {
    if (!navRef.current) return {};
    
    const buttonWidth = navRef.current.offsetWidth / navigationItems.length;
    const translateX = activeButtonIndex * buttonWidth;
    
    return {
      transform: `translateX(${translateX}px)`,
      width: `${buttonWidth}px`,
    };
  };

  return (
    <>
      {/* Barre de navigation locale modernisée */}
      <nav className={styles.localNavigation} role="navigation" aria-label="Navigation locale">
        <div className={styles.navContainer} ref={navRef}>
          {/* Sélecteur actif animé */}
          <div className={styles.activeSelector} style={getSelectorStyle()} />
          
          {navigationItems.map((item, index) => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id, index)}
              className={`${styles.navButton} ${activeSection === item.id ? styles.navButtonActive : ''}`}
              aria-current={activeSection === item.id ? 'location' : undefined}
              aria-label={`Aller à la section ${item.label}`}
              data-index={index}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              <span className={styles.navLabel}>{item.label}</span>
              {item.count > 0 && (
                <span className={styles.navBadge} aria-label={`${item.count} éléments`}>
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Bouton "Haut de page" */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className={styles.scrollTopButton}
          aria-label="Retour en haut de la page"
        >
          <ArrowUp size={20} />
        </button>
      )}
    </>
  );
}
