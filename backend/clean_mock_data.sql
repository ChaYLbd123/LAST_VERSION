-- Script SQL pour nettoyer les données mock PA001-PA004
-- et restaurer les vraies données des postes d'accostage

-- 1. Supprimer les données mock PA001-PA004
DELETE FROM POSTE_ACCOSTAGE 
WHERE id_poste IN ('PA001', 'PA002', 'PA003', 'PA004');

-- 2. Supprimer les occupations associées
DELETE FROM OCCUPATIONS_POSTE 
WHERE id_poste IN ('PA001', 'PA002', 'PA003', 'PA004');

-- 3. Insérer les vraies données des postes
INSERT INTO POSTE_ACCOSTAGE (id_poste, longueur_poste_en_m, largeur_poste_en_m, profondeur_poste_en_m) VALUES
('12', 220, 40, 12),
('13', 240, 45, 13),
('14', 180, 35, 10),
('15', 260, 45, 13),
('16', 300, 50, 14),
('16BIS', 160, 30, 9),
('17', 200, 38, 12),
('RORO', 180, 32, 11)
ON CONFLICT (id_poste) DO UPDATE SET
    longueur_poste_en_m = EXCLUDED.longueur_poste_en_m,
    largeur_poste_en_m = EXCLUDED.largeur_poste_en_m,
    profondeur_poste_en_m = EXCLUDED.profondeur_poste_en_m;

-- 4. Vérifier le résultat
SELECT 'Total des postes après nettoyage :' as info, COUNT(*) as total FROM POSTE_ACCOSTAGE;

SELECT 'Postes existants :' as info, string_agg(id_poste, ', ' ORDER BY id_poste) as postes 
FROM POSTE_ACCOSTAGE;
