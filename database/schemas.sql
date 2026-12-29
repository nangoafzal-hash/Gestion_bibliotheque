CREATE TABLE utilisateurs (
  id            SERIAL PRIMARY KEY,
  nom           VARCHAR(100) NOT NULL,
  email         VARCHAR(150) UNIQUE NOT NULL,
  mot_de_passe  VARCHAR(255) NOT NULL,
  role          VARCHAR(20) NOT NULL DEFAULT 'adherent'
                CHECK (role IN ('adherent', 'bibliothecaire')),
  cree_le       TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE categories (
  id   SERIAL PRIMARY KEY,
  nom  VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE auteurs (
  id   SERIAL PRIMARY KEY,
  nom  VARCHAR(150) NOT NULL
);

CREATE TABLE livres (
  id                 SERIAL PRIMARY KEY,
  titre              VARCHAR(200) NOT NULL,
  isbn               VARCHAR(20) UNIQUE,
  annee_publication  INT CHECK (annee_publication BETWEEN 1000 AND 2100),
  categorie_id       INT NOT NULL REFERENCES categories(id)
);

-- Jonction livres / auteurs (relation N,N)
CREATE TABLE livres_auteurs (
  livre_id   INT NOT NULL REFERENCES livres(id) ON DELETE CASCADE,
  auteur_id  INT NOT NULL REFERENCES auteurs(id),
  PRIMARY KEY (livre_id, auteur_id)
);

CREATE TABLE exemplaires (
  id        SERIAL PRIMARY KEY,
  livre_id  INT NOT NULL REFERENCES livres(id),
  cote      VARCHAR(50) UNIQUE NOT NULL,
  statut    VARCHAR(20) NOT NULL DEFAULT 'disponible'
            CHECK (statut IN ('disponible', 'emprunte', 'indisponible'))
);

CREATE TABLE emprunts (
  id                     SERIAL PRIMARY KEY,
  exemplaire_id          INT NOT NULL REFERENCES exemplaires(id),
  adherent_id            INT NOT NULL REFERENCES utilisateurs(id),
  date_emprunt           DATE NOT NULL DEFAULT CURRENT_DATE,
  date_retour_prevue     DATE NOT NULL,
  date_retour_effective  DATE,
  CHECK (date_retour_prevue >= date_emprunt),
  CHECK (date_retour_effective IS NULL OR date_retour_effective >= date_emprunt)
);

-- Un exemplaire ne peut avoir qu'un seul emprunt en cours
CREATE UNIQUE INDEX un_seul_emprunt_en_cours
  ON emprunts (exemplaire_id)
  WHERE date_retour_effective IS NULL;

CREATE TABLE reservations (
  id                SERIAL PRIMARY KEY,
  livre_id          INT NOT NULL REFERENCES livres(id),
  adherent_id       INT NOT NULL REFERENCES utilisateurs(id),
  date_reservation  TIMESTAMP NOT NULL DEFAULT NOW(),
  statut            VARCHAR(20) NOT NULL DEFAULT 'en_attente'
                    CHECK (statut IN ('en_attente', 'honoree', 'annulee'))
);

-- Pas deux reservations en attente du meme livre par le meme adherent
CREATE UNIQUE INDEX une_reservation_en_attente
  ON reservations (livre_id, adherent_id)
  WHERE statut = 'en_attente';

CREATE TABLE penalites (
  id           SERIAL PRIMARY KEY,
  adherent_id  INT NOT NULL REFERENCES utilisateurs(id),
  emprunt_id   INT NOT NULL UNIQUE REFERENCES emprunts(id),
  montant      INT NOT NULL CHECK (montant > 0),
  payee        BOOLEAN NOT NULL DEFAULT FALSE,
  cree_le      TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Index sur les cles etrangeres les plus utilisees
CREATE INDEX idx_livres_categorie ON livres (categorie_id);
CREATE INDEX idx_exemplaires_livre ON exemplaires (livre_id);
CREATE INDEX idx_emprunts_adherent ON emprunts (adherent_id);
CREATE INDEX idx_reservations_adherent ON reservations (adherent_id);