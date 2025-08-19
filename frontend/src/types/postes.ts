/**
 * Types pour les postes d'accostage
 */

export interface PosteAccostage {
  id_poste: string;
  longueur_poste_en_m?: number | null;
  largeur_poste_en_m?: number | null;
  profondeur_poste_en_m?: number | null;
  etat_poste: "utilisé" | "non utilisé" | "en maintenance";
  // Champs calculés par l'API
  capacite_restante_longueur_m?: number | null;
  capacite_restante_largeur_m?: number | null;
  capacite_restante_pct_longueur?: number | null;
  capacite_restante_pct_largeur?: number | null;
  // Champs de fallback
  longueur_restante?: number | null;
  largeur_restante?: number | null;
}

export interface Navire {
  num_escale: string;
  nom_navire: string;
  longueur_navire_en_m?: number;
  largeur_navire_en_m?: number;
  profondeur_navire_en_m?: number;
  provenance?: string;
  destination?: string;
  date_arrivee_estimee?: string;
  date_arrivee_reelle?: string;
  date_depart_estimee?: string;
  date_depart_reelle?: string;
  date_appareillage?: string;
  etat_navire: string;
  id_poste?: string;
}

export interface StatsData {
  totalPostes: number;
  postesDisponibles: number;
  naviresEnQuai: number;
  capaciteUtilisee: number;
}
