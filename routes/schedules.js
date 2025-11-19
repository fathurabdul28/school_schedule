const express = require('express');
const router = express.Router();
const { apiKeyAuth, requireAuth, requireRole } = require('../middleware/auth');
const scheduleController = require('../controllers/scheduleController');

// Apply API Key authentication to all routes
router.use(apiKeyAuth);

/**
 * @swagger
 * /api/schedules/student:
 *   get:
 *     summary: Get student schedule
 *     description: Retrieve schedule for a specific student class
 *     tags: [Schedules]
 *     parameters:
 *       - in: query
 *         name: class
 *         required: true
 *         schema:
 *           type: string
 *         description: Student class (e.g., 10A, 11B)
 *       - in: query
 *         name: day
 *         required: false
 *         schema:
 *           type: string
 *           enum: [Monday, Tuesday, Wednesday, Thursday, Friday, Saturday]
 *         description: Specific day to filter
 *     responses:
 *       200:
 *         description: Successful response
 *       401:
 *         description: Unauthorized
 */
router.get('/student', requireAuth, requireRole(['student', 'admin']), scheduleController.getStudentSchedule);

/**
 * @swagger
 * /api/schedules/teacher:
 *   get:
 *     summary: Get teacher schedule
 *     description: Retrieve schedule for a specific teacher with teaching hours calculation
 *     tags: [Schedules]
 *     parameters:
 *       - in: query
 *         name: teacherId
 *         required: true
 *         schema:
 *           type: string
 *         description: Teacher ID
 *       - in: query
 *         name: day
 *         required: false
 *         schema:
 *           type: string
 *           enum: [Monday, Tuesday, Wednesday, Thursday, Friday, Saturday]
 *         description: Specific day to filter
 *     responses:
 *       200:
 *         description: Successful response
 *       401:
 *         description: Unauthorized
 */
router.get('/teacher', requireAuth, requireRole(['teacher', 'admin']), scheduleController.getTeacherSchedule);

/**
 * @swagger
 * /api/schedules:
 *   post:
 *     summary: Create new schedule (Admin only)
 *     description: Create a new class schedule entry
 *     tags: [Schedules]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Schedule'
 *     responses:
 *       201:
 *         description: Schedule created successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.post('/', requireAuth, requireRole(['admin']), scheduleController.createSchedule);

/**
 * @swagger
 * /api/schedules:
 *   get:
 *     summary: Get all schedules (Admin only)
 *     description: Retrieve all schedules with optional filtering
 *     tags: [Schedules]
 *     parameters:
 *       - in: query
 *         name: class
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by class
 *       - in: query
 *         name: day
 *         required: false
 *         schema:
 *           type: string
 *           enum: [Monday, Tuesday, Wednesday, Thursday, Friday, Saturday]
 *         description: Filter by day
 *       - in: query
 *         name: teacherId
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by teacher ID
 *     responses:
 *       200:
 *         description: Successful response
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get('/', requireAuth, requireRole(['admin']), scheduleController.getAllSchedules);

module.exports = router;