const mongoose = require('mongoose');
const Schedule = require('./models/Schedule');
const Teacher = require('./models/Teacher');
require('dotenv').config();

const sampleTeachers = [
  {
    teacherId: "T001",
    name: "Fathur",
    email: "jFathur@school.com",
    subjects: ["Mathematics", "Calculus"],
    totalTeachingHours: 0
  },
];

const sampleSchedules = [
  {
    class: "10A",
    day: "Monday",
    time: { start: "08:00", end: "09:30" },
    subject: "Mathematics",
    teacher: { name: "Fathur", teacherId: "T001" },
    room: "A101",
    duration: 90
  },
  {
    class: "10A",
    day: "Tuesday",
    time: { start: "10:00", end: "11:30" },
    subject: "Mathematics",
    teacher: { name: "Fathur", teacherId: "T001" },
    room: "A101",
    duration: 90
  }
];

const seedDatabase = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/school_schedule';
    
    await mongoose.connect(mongoURI);
    
    await Schedule.deleteMany({});
    await Teacher.deleteMany({});
    
    await Teacher.insertMany(sampleTeachers);
    await Schedule.insertMany(sampleSchedules);
    

    
    process.exit(0);
  } catch (error) {
    process.exit(1);
  }
};

if (require.main === module) {
  seedDatabase();
}

module.exports = { sampleTeachers, sampleSchedules, seedDatabase };