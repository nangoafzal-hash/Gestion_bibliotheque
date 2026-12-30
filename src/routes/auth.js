const express = require('express');
const jwt = require('jsonwebtoken');
const verifierToken = require('../middleware/auth');
const utilisateurs = require('../services/utilisateurs.service');

const router = express.Router();

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const estTexte = (valeur) => typeof valeur === 'string';

router.post('/register', async (req, res, next) => {
  const { nom, email, mot_de_passe } = req.body || {};

  if (!estTexte(nom) || !estTexte(email) || !estTexte(mot_de_passe) ||
      !nom.trim() || !email.trim() || !mot_de_passe) {
    return res.status(400).json({ erreur: 'Nom, e-mail et mot de passe sont obligatoires' });
  }

  const nomPropre = nom.trim();
  const emailPropre = email.trim().toLowerCase();

  if (nomPropre.length > 100 || emailPropre.length > 150) {
    return res.status(400).json({ erreur: 'Nom ou e-mail trop long' });
  }
  if (!REGEX_EMAIL.test(emailPropre)) {
    return res.status(400).json({ erreur: 'Adresse e-mail invalide' });
  }
  if (mot_de_passe.length < 8 || mot_de_passe.length > 72) {
    return res.status(400).json({ erreur: 'Le mot de passe doit contenir entre 8 et 72 caractères' });
  }

  try {
    const utilisateur = await utilisateurs.creerAdherent({
      nom: nomPropre,
      email: emailPropre,
      motDePasse: mot_de_passe,
    });
    res.status(201).json(utilisateur);
  } catch (erreur) {
    if (erreur.code === '23505') {
      return res.status(409).json({ erreur: 'Un compte existe déjà avec cet e-mail' });
    }
    next(erreur);
  }
});

router.post('/login', async (req, res, next) => {
  const { email, mot_de_passe } = req.body || {};

  if (!estTexte(email) || !estTexte(mot_de_passe) || !email.trim() || !mot_de_passe) {
    return res.status(400).json({ erreur: 'E-mail et mot de passe sont obligatoires' });
  }

  try {
    const utilisateur = await utilisateurs.verifierIdentifiants(
      email.trim().toLowerCase(),
      mot_de_passe
    );
    if (!utilisateur) {
      return res.status(401).json({ erreur: 'Identifiants invalides' });
    }

    const token = jwt.sign(
      { id: utilisateur.id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES || '1h' }
    );
    res.json({ token, user: utilisateur });
  } catch (erreur) {
    next(erreur);
  }
});

router.get('/me', verifierToken, (req, res) => {
  res.json(req.user);
});

module.exports = router;