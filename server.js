require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const scheduleRoutes = require('./routes/schedules');
const reportRoutes = require('./routes/reports');

const app = express();
const PORT = process.env.PORT || 3000;

connectDB();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'School Schedule API',
      version: '1.0.0',
      description: 'REST API for School Schedule Management System',
      contact: {
        name: 'API Support',
        email: 'support@school.com'
      }
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Development server',
      },
      {
        url: 'https://your-app.onrender.com',
        description: 'Production server',
      }
    ],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-api-key'
        }
      },
      schemas: {
        Schedule: {
          type: 'object',
          required: ['class', 'day', 'time', 'subject', 'teacher', 'room', 'duration'],
          properties: {
            class: {
              type: 'string',
              example: '10A'
            },
            day: {
              type: 'string',
              enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
              example: 'Monday'
            },
            time: {
              type: 'object',
              properties: {
                start: {
                  type: 'string',
                  example: '08:00'
                },
                end: {
                  type: 'string',
                  example: '09:30'
                }
              }
            },
            subject: {
              type: 'string',
              example: 'Mathematics'
            },
            teacher: {
              type: 'object',
              properties: {
                name: {
                  type: 'string',
                  example: 'John Doe'
                },
                teacherId: {
                  type: 'string',
                  example: 'T001'
                }
              }
            },
            room: {
              type: 'string',
              example: 'A101'
            },
            duration: {
              type: 'number',
              example: 90
            }
          }
        }
      }
    },
    security: [{
      ApiKeyAuth: []
    }]
  },
  apis: ['./routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

app.use('/api/schedules', scheduleRoutes);
app.use('/api/reports', reportRoutes);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'School Schedule API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to School Schedule API',
    documentation: '/api-docs',
    endpoints: {
      schedules: '/api/schedules',
      reports: '/api/reports',
      health: '/health'
    },
    version: '1.0.0'
  });
});

app.use((err, req, res, next) => {
  res.status(500).json({
    status: 'error',
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong!' : err.message
  });
});

app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found',
    path: req.originalUrl
  });
});

process.on('unhandledRejection', (err, promise) => {
});

app.listen(PORT, () => {

});

module.exports = app;