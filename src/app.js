const adherentsRoutes = require('./routes/adherents');
const path = require('path');
const express = require('express');
const authRoutes = require('./routes/auth');
const { routeIntrouvable, gestionnaireErreurs } = require('./middleware/erreurs');

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/sante', (req, res) => {
  res.json({ statut: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/adherents', adherentsRoutes);

app.use('/api', routeIntrouvable);
app.use(gestionnaireErreurs);

module.exports = app;