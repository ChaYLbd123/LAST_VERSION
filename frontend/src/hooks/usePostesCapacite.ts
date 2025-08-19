import { useState, useEffect, useCallback } from 'react';
import { getPostesCapacite } from '../services/api';

export interface Poste {
  id_poste: string;
  longueur_poste_en_m: number;
  largeur_poste_en_m: number;
  profondeur_poste_en_m: number;
  etat_poste: "utilisé" | "non utilisé" | "en maintenance";
  // Champs calculés par l'API
  capacite_restante_longueur_m: number;
  capacite_restante_largeur_m: number;
  capacite_restante_pct_longueur: number;
  capacite_restante_pct_largeur: number;
}

export interface UsePostesCapaciteReturn {
  data: Poste[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function usePostesCapacite(): UsePostesCapaciteReturn {
  const [data, setData] = useState<Poste[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const postes = await getPostesCapacite();
      setData(postes);
    } catch (err: any) {
      console.error('Erreur lors du chargement des postes:', err);
      
      // Gérer les erreurs d'authentification
      if (err?.status === 401) {
        setError('Session expirée');
        // TODO: Rediriger vers la page de login
        // window.location.href = '/login';
      } else {
        setError('Erreur de connexion');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    isLoading,
    error,
    refresh
  };
}
