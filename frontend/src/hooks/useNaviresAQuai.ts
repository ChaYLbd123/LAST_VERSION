import { useState, useEffect, useCallback } from 'react';
import { getOccupationsActives } from '../services/api';

export interface Navire {
  num_escale: string;
  nom_navire: string;
  longueur_navire_en_m?: number;
  largeur_navire_en_m?: number;
  profondeur_navire_en_m?: number;
  provenance?: string;
  destination?: string;
  date_arrivee_estimee?: string;
  date_depart_estimee?: string;
  date_arrivee_reelle?: string;
  date_depart_reelle?: string;
  date_appareillage?: string;
  etat_navire: string;
  id_poste?: string;
}

export interface UseNaviresAQuaiReturn {
  data: Navire[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useNaviresAQuai(): UseNaviresAQuaiReturn {
  const [data, setData] = useState<Navire[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const navires = await getOccupationsActives();
      setData(navires);
    } catch (err: any) {
      console.error('Erreur lors du chargement des navires à quai:', err);
      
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
