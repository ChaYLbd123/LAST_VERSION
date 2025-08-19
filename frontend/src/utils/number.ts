/**
 * Fonction utilitaire sécurisée pour formater les nombres
 * @param value - La valeur à formater (peut être undefined, null, string ou number)
 * @param digits - Nombre de décimales (défaut: 2)
 * @returns String formaté ou "—" si la valeur n'est pas un nombre valide
 */
export function fmtNum(value: unknown, digits = 2): string {
  const num = Number(value);
  return Number.isFinite(num) ? num.toFixed(digits) : "—";
}

/**
 * Fonction pour convertir une valeur en nombre sécurisé
 * @param value - La valeur à convertir
 * @returns Nombre ou null si invalide
 */
export function safeNumber(value: unknown): number | null {
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

/**
 * Fonction pour vérifier si une valeur est un nombre valide
 * @param value - La valeur à vérifier
 * @returns true si c'est un nombre valide
 */
export function isValidNumber(value: unknown): boolean {
  return Number.isFinite(Number(value));
}
