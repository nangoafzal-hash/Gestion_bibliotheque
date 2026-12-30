const CODES_DONNEES_INVALIDES = ['22001', '22007', '22008', '23514'];

function routeIntrouvable(req, res) {
  res.status(404).json({ erreur: 'Route introuvable' });
}

function gestionnaireErreurs(erreur, req, res, next) {
  if (erreur.type === 'entity.parse.failed') {
    return res.status(400).json({ erreur: 'JSON invalide' });
  }
  if (CODES_DONNEES_INVALIDES.includes(erreur.code)) {
    return res.status(400).json({ erreur: 'Données invalides' });
  }
  console.error(erreur);
  res.status(500).json({ erreur: 'Erreur serveur' });
}

module.exports = { routeIntrouvable, gestionnaireErreurs };