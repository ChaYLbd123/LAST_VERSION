-- Nettoyer les données mock PA001-PA004
DELETE FROM POSTE_ACCOSTAGE WHERE id_poste IN ('PA001', 'PA002', 'PA003', 'PA004');

-- Insérer les vraies données
INSERT INTO POSTE_ACCOSTAGE (id_poste, longueur_poste_en_m, largeur_poste_en_m, profondeur_poste_en_m) VALUES
('12', 220, 40, 12),
('13', 240, 45, 13),
('14', 180, 35, 10),
('15', 260, 45, 13),
('16', 300, 50, 14),
('16BIS', 160, 30, 9),
('17', 200, 38, 12),
('RORO', 180, 32, 11);

-- Vérifier le résultat
SELECT COUNT(*) as total_postes FROM POSTE_ACCOSTAGE;
SELECT id_poste FROM POSTE_ACCOSTAGE ORDER BY id_poste;
