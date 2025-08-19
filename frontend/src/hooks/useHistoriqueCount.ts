import { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';

export function useHistoriqueCount() {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCount = async () => {
      setLoading(true);
      try {
        const result = await apiFetch('/api/navires/historique/?page=1&page_size=1');
        setCount(result.count || 0);
      } catch (error) {
        console.error('Erreur lors de la récupération du nombre d\'éléments:', error);
        setCount(0);
      } finally {
        setLoading(false);
      }
    };

    fetchCount();
  }, []);

  return { count, loading };
}
