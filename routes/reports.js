const express = require('express');
const router = express.Router();
const { apiKeyAuth, requireAuth, requireRole } = require('../middleware/auth');
const reportController = require('../controllers/reportController');

router.use(apiKeyAuth);

router.get('/daily', requireAuth, requireRole(['admin']), reportController.generateDailyReport);

router.get('/monthly-teacher', requireAuth, requireRole(['admin']), reportController.generateMonthlyTeacherReport);

router.get('/export-excel', requireAuth, requireRole(['admin']), reportController.exportToExcel);

module.exports = router;