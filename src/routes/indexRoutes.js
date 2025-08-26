const express = require('express');
const router = express.Router();
const path = require('path');
const authRoutes = require('./authRoutes');

router.use('/api', authRoutes);

router.get('/', (req, res) => {
  res.sendFile('login.html', { root: path.join(__dirname, '../views') });
});

module.exports = router;
