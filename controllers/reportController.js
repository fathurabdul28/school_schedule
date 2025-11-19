const Schedule = require('../models/Schedule');
const Teacher = require('../models/Teacher');
const XLSX = require('xlsx');
const path = require('path');

exports.generateDailyReport = async (req, res) => {
  try {
    const { date, class: className } = req.query;
    
    const filter = {};
    if (className) filter.class = className;
    
    const schedules = await Schedule.find(filter);
    
    const report = schedules.reduce((acc, schedule) => {
      const key = `${schedule.day}_${schedule.class}`;
      if (!acc[key]) {
        acc[key] = {
          day: schedule.day,
          class: schedule.class,
          totalSubjects: 0,
          totalHours: 0,
          subjects: []
        };
      }
      
      acc[key].totalSubjects++;
      acc[key].totalHours += schedule.duration / 60;
      acc[key].subjects.push({
        subject: schedule.subject,
        teacher: schedule.teacher.name,
        time: `${schedule.time.start} - ${schedule.time.end}`,
        duration: schedule.duration
      });
      
      return acc;
    }, {});
    
    res.json({
      status: 'success',
      data: Object.values(report)
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

exports.generateMonthlyTeacherReport = async (req, res) => {
  try {
    const { month, year } = req.query;
    
    const teachers = await Teacher.find();
    const schedules = await Schedule.find();
    
    const report = teachers.map(teacher => {
      const teacherSchedules = schedules.filter(
        s => s.teacher.teacherId === teacher.teacherId
      );
      
      const weeklyHours = teacherSchedules.reduce((total, schedule) => 
        total + (schedule.duration / 60), 0
      );
      
      const monthlyHours = weeklyHours * 4; 
      
      return {
        teacherId: teacher.teacherId,
        teacherName: teacher.name,
        subjects: teacher.subjects,
        weeklyTeachingHours: weeklyHours,
        monthlyTeachingHours: monthlyHours,
        totalClasses: teacherSchedules.length
      };
    });
    
    res.json({
      status: 'success',
      data: report
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

exports.exportToExcel = async (req, res) => {
  try {
    const schedules = await Schedule.find().sort({ class: 1, day: 1, 'time.start': 1 });
    
    const excelData = schedules.map(schedule => ({
      'Kelas': schedule.class,
      'Hari': schedule.day,
      'Mata Pelajaran': schedule.subject,
      'Guru': schedule.teacher.name,
      'ID Guru': schedule.teacher.teacherId,
      'Waktu Mulai': schedule.time.start,
      'Waktu Selesai': schedule.time.end,
      'Durasi (menit)': schedule.duration,
      'Ruangan': schedule.room
    }));
    
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);
    
    XLSX.utils.book_append_sheet(wb, ws, 'Jadwal Pelajaran');
    
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=jadwal-pelajaran.xlsx');
    
    res.send(buf);
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};