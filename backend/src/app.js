const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Pharma Attendance API is running!');
});

// Routes
const authRoutes = require('./modules/auth/auth.routes');
const employeeRoutes = require('./modules/employees/employee.routes');
const shiftRoutes = require('./modules/shifts/shift.routes');
const stageRoutes = require('./modules/stages/stage.routes');
const registrationRoutes = require('./modules/registrations/registration.routes');
const attendanceRoutes = require('./modules/attendance/attendance.routes');
const reportRoutes = require('./modules/reports/report.routes');

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/employees', employeeRoutes);
app.use('/api/v1/shifts', shiftRoutes);
app.use('/api/v1/stages', stageRoutes);
app.use('/api/v1/registrations', registrationRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/reports', reportRoutes);

if (require.main === module) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = app;
