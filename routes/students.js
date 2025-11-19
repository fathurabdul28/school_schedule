const express = require('express');
const Schedule = require('../models/Schedule');
const User = require('../models/User');
const { apiKeyAuth, requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(apiKeyAuth);

/**
 * @swagger
 * /api/students/schedule:
 *   get:
 *     summary: Get student's daily schedule (Student only)
 *     tags: [Students]
 *     parameters:
 *       - in: query
 *         name: day
 *         schema:
 *           type: string
 *         description: Specific day to get schedule for
 *     responses:
 *       200:
 *         description: Student's schedule
 */
router.get('/schedule', requireAuth, requireRole('student'), async (req, res) => {
  try {
    const { day } = req.query;
    
    // Get student's class from profile
    const student = await User.findById(req.user.userId);
    const studentClass = student.profile?.class || 'default-class';
    
    const filter = { class: studentClass };
    if (day) filter.day = day;
    
    const schedules = await Schedule.find(filter)
      .populate('teacher', 'username profile.fullName')
      .sort({ 'time.start': 1 });
    
    res.json({
      student: student.username,
      class: studentClass,
      schedule: schedules
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;