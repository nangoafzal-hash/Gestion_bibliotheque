const bcrypt = require('bcrypt');
const pool = require('../db');

async function creerAdherent({ nom, email, motDePasse }) {
  const hash = await bcrypt.hash(motDePasse, 10);

  const resultat = await pool.query(
    `INSERT INTO utilisateurs (nom, email, mot_de_passe)
     VALUES ($1, $2, $3)
     RETURNING id, nom, email, role, cree_le`,
    [nom, email, hash]
  );
  return resultat.rows[0];
}

async function verifierIdentifiants(email, motDePasse) {
  const resultat = await pool.query(
    'SELECT id, nom, email, role, mot_de_passe FROM utilisateurs WHERE email = $1',
    [email]
  );
  const utilisateur = resultat.rows[0];

  const valide = utilisateur && await bcrypt.compare(motDePasse, utilisateur.mot_de_passe);
  if (!valide) {
    return null;
  }

  const { mot_de_passe, ...publics } = utilisateur;
  return publics;
}

async function trouverParId(id) {
  const resultat = await pool.query(
    'SELECT id, nom, email, role FROM utilisateurs WHERE id = $1',
    [id]
  );
  return resultat.rows[0] || null;
}
async function listerAdherents() {
  const resultat = await pool.query(
    `SELECT id, nom, email, cree_le
     FROM utilisateurs
     WHERE role = 'adherent'
     ORDER BY nom`
  );
  return resultat.rows;
}
module.exports = { creerAdherent, verifierIdentifiants, trouverParId, listerAdherents };