function autoriser(...rolesAutorises) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ erreur: 'Non authentifié' });
    }
    if (!rolesAutorises.includes(req.user.role)) {
      return res.status(403).json({ erreur: 'Accès interdit' });
    }
    next();
  };
}

module.exports = autoriser;