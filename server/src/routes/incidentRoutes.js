const express = require('express');
const ctrl = require('../controllers/incidentController');

const router = express.Router();

router.get('/', ctrl.listIncidents);
router.post('/', ctrl.createIncident);
router.patch('/:id', ctrl.updateIncident);
router.delete('/:id', ctrl.deleteIncident);

module.exports = router;
