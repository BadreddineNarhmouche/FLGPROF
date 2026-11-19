-- Schéma public CASAK AUTO. Flyway est l'unique outil de création/évolution.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE famille (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code varchar(32) NOT NULL UNIQUE,
    nom_fr varchar(120) NOT NULL,
    nom_ar varchar(120),
    nom_en varchar(120),
    description text,
    icone varchar(80),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE produit (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_casak varchar(80) NOT NULL UNIQUE,
    famille_id uuid NOT NULL REFERENCES famille(id),
    designation varchar(255) NOT NULL,
    dimensions varchar(500),
    description text,
    caracteristiques jsonb NOT NULL DEFAULT '{}'::jsonb,
    images jsonb NOT NULL DEFAULT '[]'::jsonb,
    segment varchar(20) NOT NULL CHECK (segment IN ('AUTO', 'UTILITAIRE', 'POIDS_LOURD')),
    actif boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE marque (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    nom varchar(120) NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE modele (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    marque_id uuid NOT NULL REFERENCES marque(id),
    nom varchar(120) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT uk_modele_marque_nom UNIQUE (marque_id, nom)
);

CREATE TABLE vehicule (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    modele_id uuid NOT NULL REFERENCES modele(id),
    motorisation varchar(160),
    annee_debut integer CHECK (annee_debut IS NULL OR annee_debut BETWEEN 1900 AND 2200),
    annee_fin integer CHECK (annee_fin IS NULL OR annee_fin BETWEEN 1900 AND 2200),
    carburant varchar(40),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT ck_vehicule_annees CHECK (annee_fin IS NULL OR annee_debut IS NULL OR annee_fin >= annee_debut),
    CONSTRAINT uk_vehicule_variante UNIQUE NULLS NOT DISTINCT (modele_id, motorisation, annee_debut, annee_fin, carburant)
);

CREATE TABLE compatibilite (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    produit_id uuid NOT NULL REFERENCES produit(id) ON DELETE CASCADE,
    vehicule_id uuid NOT NULL REFERENCES vehicule(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT uk_compatibilite UNIQUE (produit_id, vehicule_id)
);

CREATE TABLE equivalence (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    produit_id uuid NOT NULL REFERENCES produit(id) ON DELETE CASCADE,
    marque_externe varchar(120) NOT NULL,
    reference_externe varchar(120) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT uk_equivalence UNIQUE (produit_id, marque_externe, reference_externe)
);

CREATE TABLE actualite (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    titre varchar(255) NOT NULL,
    slug varchar(255) NOT NULL UNIQUE,
    resume text NOT NULL,
    contenu text NOT NULL,
    image varchar(500),
    date_publication date NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE contact (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    nom varchar(120) NOT NULL,
    email varchar(254) NOT NULL,
    telephone varchar(40),
    entreprise varchar(160),
    sujet varchar(180),
    message text NOT NULL,
    ip_hash varchar(128) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE demande_distributeur (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    nom varchar(120) NOT NULL,
    email varchar(254) NOT NULL,
    telephone varchar(40) NOT NULL,
    entreprise varchar(160) NOT NULL,
    ville varchar(120) NOT NULL,
    pays varchar(120) NOT NULL,
    activite varchar(160),
    message text,
    ip_hash varchar(128) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Recherche catalogue et recherche croisée.
CREATE INDEX idx_produit_reference_casak ON produit (reference_casak);
CREATE INDEX idx_produit_famille_segment_actif ON produit (famille_id, segment, actif);
CREATE INDEX idx_produit_designation_lower ON produit (lower(designation));
CREATE INDEX idx_equivalence_reference_externe_lower ON equivalence (lower(reference_externe));
CREATE INDEX idx_equivalence_produit ON equivalence (produit_id);
CREATE INDEX idx_modele_marque ON modele (marque_id);
CREATE INDEX idx_vehicule_modele ON vehicule (modele_id);
CREATE INDEX idx_compatibilite_vehicule ON compatibilite (vehicule_id);
CREATE INDEX idx_actualite_date_publication ON actualite (date_publication DESC);
