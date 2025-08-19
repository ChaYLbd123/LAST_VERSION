'use client';

import React, { useState, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';

interface RefreshButtonProps {
  onClick: () => Promise<void>;
  size?: 'lg' | 'md';
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

export default function RefreshButton({ 
  onClick, 
  size = 'md', 
  className = '', 
  ariaLabel = 'Actualiser',
  disabled = false
}: RefreshButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = useCallback(async () => {
    if (isLoading || disabled) return; // Debounce + disabled
    
    setIsLoading(true);
    try {
      await onClick();
    } finally {
      // Délai minimum pour éviter le clignotement
      setTimeout(() => setIsLoading(false), 300);
    }
  }, [onClick, isLoading, disabled]);

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isLoading || disabled}
      aria-busy={isLoading}
      aria-live="polite"
      aria-label={ariaLabel}
      title="Actualiser"
      className={className}
      style={{
        background: 'linear-gradient(135deg, #005baa 0%, #1d4ed8 100%)',
        color: 'white',
        border: 'none',
        padding: size === 'lg' ? '0.875rem 1.5rem' : '0.75rem 1.25rem', // lg = addShipButton, md = plus petit
        borderRadius: '0.75rem',
        fontWeight: 600,
        fontSize: size === 'lg' ? '1rem' : '0.875rem', // lg = addShipButton, md = plus petit
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        opacity: isLoading ? 0.6 : 1,
        transform: isLoading ? 'none' : 'translateY(0)',
        width: size === 'lg' ? '100%' : 'auto', // lg = pleine largeur, md = auto
        minWidth: 'fit-content'
      }}
      onMouseOver={(e) => {
        if (!isLoading) {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 91, 170, 0.3)';
        }
      }}
      onMouseOut={(e) => {
        if (!isLoading) {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
        }
      }}
    >
      <RefreshCw 
        size={size === 'lg' ? 20 : 16} // lg = même taille que addShipButton, md = plus petit
        className={isLoading ? 'animate-spin' : ''}
      />
      {isLoading ? 'Actualisation...' : 'Actualiser'}
    </button>
  );
}
