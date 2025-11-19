const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school_schedule', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const User = mongoose.model('User', new mongoose.Schema({
  username: String, email: String, password: String, role: String,
  profile: { fullName: String, class: String }
}, { timestamps: true }));

const Schedule = mongoose.model('Schedule', new mongoose.Schema({
  day: String, time: { start: String, end: String }, subject: String,
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  class: String, room: String, duration: Number
}, { timestamps: true }));

const apiKeyAuth = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey || apiKey !== process.env.API_KEY) {
    return res.status(403).json({ error: 'Invalid API Key' });
  }
  next();
};


app.post('/api/auth/register', apiKeyAuth, async (req, res) => {
  try {
    const { username, email, password, role, fullName, class: studentClass } = req.body;
    
    const user = new User({
      username, email, password, role,
      profile: { fullName, class: role === 'student' ? studentClass : undefined }
    });
    
    await user.save();
    
    res.status(201).json({
      message: 'User registered successfully',
      user: { id: user._id, username, email, role, fullName }
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/auth/users', apiKeyAuth, async (req, res) => {
  try {
    const users = await User.find({}, { password: 0 });
    res.json(users);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/schedules', apiKeyAuth, async (req, res) => {
  try {
    const schedule = new Schedule(req.body);
    await schedule.save();
    
    await schedule.populate('teacher', 'username profile.fullName');
    
    res.status(201).json({
      message: 'Schedule created successfully',
      schedule
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/schedules', apiKeyAuth, async (req, res) => {
  try {
    const { day, class: className, teacher } = req.query;
    const filter = {};
    
    if (day) filter.day = day;
    if (className) filter.class = className;
    if (teacher) filter.teacher = teacher;
    
    const schedules = await Schedule.find(filter)
      .populate('teacher', 'username profile.fullName')
      .sort({ day: 1, 'time.start': 1 });
    
    res.json(schedules);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/', (req, res) => {
  res.json({
    message: '🏫 School Schedule API - SIMPLE VERSION',
    endpoints: [
      'POST /api/auth/register',
      'GET  /api/auth/users', 
      'POST /api/schedules',
      'GET  /api/schedules'
    ]
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {

});