require('dotenv').config();
const bcrypt = require('bcrypt');
const pool = require('../src/db');

async function main() {
  const [nom, email, motDePasse] = process.argv.slice(2);

  if (!nom || !email || !motDePasse) {
    console.log('Usage : node scripts/creer-bibliothecaire.js "Nom" email motdepasse');
    return;
  }
  if (motDePasse.length < 8) {
    console.log('Le mot de passe doit contenir au moins 8 caracteres');
    return;
  }

  const hash = await bcrypt.hash(motDePasse, 10);
  const resultat = await pool.query(
    `INSERT INTO utilisateurs (nom, email, mot_de_passe, role)
     VALUES ($1, $2, $3, 'bibliothecaire')
     RETURNING id, nom, email, role`,
    [nom, email.toLowerCase(), hash]
  );
  console.log('Bibliothecaire cree :', resultat.rows[0]);
}

main()
  .catch((erreur) => {
    if (erreur.code === '23505') {
      console.log('Cet e-mail existe deja');
    } else {
      console.error(erreur);
    }
    process.exitCode = 1;
  })
  .finally(() => pool.end());