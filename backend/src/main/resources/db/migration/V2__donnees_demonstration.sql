-- Jeu de démonstration : références fictives, à remplacer ou enrichir par l'import CSV.
INSERT INTO famille (code, nom_fr, nom_ar, nom_en, description, icone) VALUES
    ('air', 'Filtres à air', 'فلاتر الهواء', 'Air filters', 'Filtration efficace de l''air admis par le moteur.', 'wind'),
    ('huile', 'Filtres à huile', 'فلاتر الزيت', 'Oil filters', 'Protection durable des composants de lubrification.', 'droplet'),
    ('gasoil', 'Filtres à gasoil', 'فلاتر الوقود', 'Fuel filters', 'Protection de l''injection contre les impuretés et l''eau.', 'fuel'),
    ('habitacle', 'Filtres d''habitacle', 'فلاتر المقصورة', 'Cabin filters', 'Confort de conduite et filtration des poussières et pollens.', 'car')
ON CONFLICT (code) DO NOTHING;

INSERT INTO marque (nom) VALUES ('Renault'), ('Dacia'), ('Peugeot'), ('Volvo Trucks')
ON CONFLICT (nom) DO NOTHING;

INSERT INTO modele (marque_id, nom)
SELECT marque.id, valeurs.nom
FROM (VALUES ('Renault', 'Clio IV'), ('Dacia', 'Duster'), ('Peugeot', 'Partner'), ('Volvo Trucks', 'FH')) AS valeurs(marque, nom)
JOIN marque ON marque.nom = valeurs.marque
ON CONFLICT (marque_id, nom) DO NOTHING;

INSERT INTO vehicule (modele_id, motorisation, annee_debut, annee_fin, carburant)
SELECT modele.id, valeurs.motorisation, valeurs.annee_debut, valeurs.annee_fin, valeurs.carburant
FROM (VALUES
    ('Renault', 'Clio IV', '1.5 dCi 90', 2012, 2020, 'Diesel'),
    ('Dacia', 'Duster', '1.5 dCi 110', 2018, 2024, 'Diesel'),
    ('Peugeot', 'Partner', '1.6 BlueHDi', 2019, 2024, 'Diesel'),
    ('Volvo Trucks', 'FH', 'D13K', 2013, 2024, 'Diesel')
) AS valeurs(marque, modele, motorisation, annee_debut, annee_fin, carburant)
JOIN marque ON marque.nom = valeurs.marque
JOIN modele ON modele.marque_id = marque.id AND modele.nom = valeurs.modele
ON CONFLICT (modele_id, motorisation, annee_debut, annee_fin, carburant) DO NOTHING;

INSERT INTO produit (reference_casak, famille_id, designation, dimensions, description, caracteristiques, images, segment, actif)
SELECT valeurs.reference_casak, famille.id, valeurs.designation, valeurs.dimensions, valeurs.description,
       valeurs.caracteristiques::jsonb, '[]'::jsonb, valeurs.segment::varchar, true
FROM (VALUES
    ('FLG-A-1001', 'air', 'Filtre à air moteur Renault / Dacia', 'L 285 × l 170 × H 55 mm', 'Filtre à air haute efficacité pour motorisations diesel légères.', '{"longueur_mm":"285","largeur_mm":"170","hauteur_mm":"55"}', 'AUTO'),
    ('FLG-H-2001', 'huile', 'Filtre à huile cartouche Renault', 'H 116 × Ø 53 mm', 'Cartouche de filtration d''huile à haute précision.', '{"hauteur_mm":"116","diametre_mm":"53"}', 'AUTO'),
    ('FLG-G-3001', 'gasoil', 'Filtre à gasoil Peugeot Partner', 'H 150 × Ø 92 mm', 'Filtration du gasoil avec protection renforcée de l''injection.', '{"hauteur_mm":"150","diametre_mm":"92","separation_eau":"oui"}', 'UTILITAIRE'),
    ('FLG-C-4001', 'habitacle', 'Filtre d''habitacle Dacia Duster', 'L 240 × l 190 × H 30 mm', 'Filtre habitacle contre poussières, pollen et particules fines.', '{"longueur_mm":"240","largeur_mm":"190","hauteur_mm":"30"}', 'AUTO'),
    ('FLG-A-9001', 'air', 'Filtre à air poids lourd Volvo FH', 'L 495 × Ø 290 mm', 'Filtre à air conçu pour les usages intensifs poids lourds.', '{"longueur_mm":"495","diametre_mm":"290"}', 'POIDS_LOURD')
) AS valeurs(reference_casak, famille_code, designation, dimensions, description, caracteristiques, segment)
JOIN famille ON famille.code = valeurs.famille_code
ON CONFLICT (reference_casak) DO NOTHING;

INSERT INTO equivalence (produit_id, marque_externe, reference_externe)
SELECT produit.id, valeurs.marque_externe, valeurs.reference_externe
FROM (VALUES
    ('FLG-A-1001', 'MANN-FILTER', 'C 2672'),
    ('FLG-H-2001', 'PURFLUX', 'L358A'),
    ('FLG-G-3001', 'BOSCH', 'F 026 402 829'),
    ('FLG-C-4001', 'MANN-FILTER', 'CU 24011'),
    ('FLG-A-9001', 'DONALDSON', 'P951102')
) AS valeurs(reference_casak, marque_externe, reference_externe)
JOIN produit ON produit.reference_casak = valeurs.reference_casak
ON CONFLICT (produit_id, marque_externe, reference_externe) DO NOTHING;

INSERT INTO compatibilite (produit_id, vehicule_id)
SELECT produit.id, vehicule.id
FROM (VALUES
    ('FLG-A-1001', 'Renault', 'Clio IV', '1.5 dCi 90'),
    ('FLG-H-2001', 'Renault', 'Clio IV', '1.5 dCi 90'),
    ('FLG-A-1001', 'Dacia', 'Duster', '1.5 dCi 110'),
    ('FLG-C-4001', 'Dacia', 'Duster', '1.5 dCi 110'),
    ('FLG-G-3001', 'Peugeot', 'Partner', '1.6 BlueHDi'),
    ('FLG-A-9001', 'Volvo Trucks', 'FH', 'D13K')
) AS valeurs(reference_casak, marque, modele, motorisation)
JOIN produit ON produit.reference_casak = valeurs.reference_casak
JOIN marque ON marque.nom = valeurs.marque
JOIN modele ON modele.marque_id = marque.id AND modele.nom = valeurs.modele
JOIN vehicule ON vehicule.modele_id = modele.id AND vehicule.motorisation = valeurs.motorisation
ON CONFLICT (produit_id, vehicule_id) DO NOTHING;

INSERT INTO actualite (titre, slug, resume, contenu, image, date_publication) VALUES
    ('CASAK AUTO développe sa gamme FLG PRO FILTER', 'developpement-gamme-flg-pro-filter', 'Une gamme de démonstration en attendant les actualités validées.', 'Cet article de démonstration sera remplacé par un contenu éditorial validé avant publication.', NULL, CURRENT_DATE)
ON CONFLICT (slug) DO NOTHING;
