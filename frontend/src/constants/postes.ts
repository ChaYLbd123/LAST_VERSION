// Liste officielle des postes du port d'Agadir
export const POSTES_AGADIR = ["12", "13", "14", "15", "16", "16bis", "17", "RORO"] as const;

// Type pour les postes valides
export type PosteAgadir = typeof POSTES_AGADIR[number];

// Fonction utilitaire pour valider un poste
export const isValidPoste = (poste: string): poste is PosteAgadir => {
  return POSTES_AGADIR.includes(poste as PosteAgadir);
};

// Fonction pour obtenir les options du select avec "Tous"
export const getPosteOptions = () => {
  return [
    { value: "Tous", label: "Tous" },
    ...POSTES_AGADIR.map(poste => ({ value: poste, label: poste }))
  ];
};

// Fonction pour obtenir les options du select sans "Tous"
export const getPosteSelectOptions = () => {
  return POSTES_AGADIR.map(poste => ({ value: poste, label: poste }));
};
