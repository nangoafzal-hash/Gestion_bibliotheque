const jwt = require('jsonwebtoken');
const { trouverParId } = require('../services/utilisateurs.service');

async function verifierToken(req, res, next) {
  const enTete = req.headers.authorization;

  if (!enTete || !enTete.startsWith('Bearer ')) {
    return res.status(401).json({ erreur: 'Jeton manquant' });
  }

  let donnees;
  try {
    donnees = jwt.verify(enTete.split(' ')[1], process.env.JWT_SECRET);
  } catch (erreur) {
    return res.status(401).json({ erreur: 'Jeton invalide ou expiré' });
  }

  try {
    const utilisateur = await trouverParId(donnees.id);
    if (!utilisateur) {
      return res.status(401).json({ erreur: 'Compte introuvable' });
    }
    req.user = utilisateur;
    next();
  } catch (erreur) {
    next(erreur);
  }
}

module.exports = verifierToken;