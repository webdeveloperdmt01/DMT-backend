const express = require('express');
const router = express.Router();
const leadsController = require('../controllers/leadsController');
const authMiddleware = require('../middlewares/authMiddleware');

router.get('/', authMiddleware, leadsController.getAllLeads);

router.post('/', leadsController.createLead);

router.delete('/:id', authMiddleware, leadsController.deleteLead);

module.exports = router;
