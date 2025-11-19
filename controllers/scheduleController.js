const Schedule = require('../models/Schedule');
const Teacher = require('../models/Teacher');

exports.getStudentSchedule = async (req, res) => {
  try {
    const { class: studentClass, day } = req.query;
    
    const filter = { class: studentClass };
    if (day) filter.day = day;
    
    const schedules = await Schedule.find(filter).sort({ 'time.start': 1 });
    
    res.json({
      status: 'success',
      data: schedules
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

exports.getTeacherSchedule = async (req, res) => {
  try {
    const { teacherId, day } = req.query;
    
    const filter = { 'teacher.teacherId': teacherId };
    if (day) filter.day = day;
    
    const schedules = await Schedule.find(filter).sort({ 'time.start': 1 });
    
    const totalMinutes = schedules.reduce((total, schedule) => total + schedule.duration, 0);
    const totalHours = totalMinutes / 60;
    
    res.json({
      status: 'success',
      data: {
        schedules,
        summary: {
          totalClasses: schedules.length,
          totalTeachingHours: totalHours
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

exports.createSchedule = async (req, res) => {
  try {
    const schedule = await Schedule.create(req.body);
    
    // Update teacher's total teaching hours
    await Teacher.findOneAndUpdate(
      { teacherId: req.body.teacher.teacherId },
      { $inc: { totalTeachingHours: req.body.duration / 60 } }
    );
    
    res.status(201).json({
      status: 'success',
      data: schedule
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

exports.getAllSchedules = async (req, res) => {
  try {
    const { class: className, day, teacherId } = req.query;
    
    const filter = {};
    if (className) filter.class = className;
    if (day) filter.day = day;
    if (teacherId) filter['teacher.teacherId'] = teacherId;
    
    const schedules = await Schedule.find(filter).sort({ class: 1, day: 1, 'time.start': 1 });
    
    res.json({
      status: 'success',
      data: schedules
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};