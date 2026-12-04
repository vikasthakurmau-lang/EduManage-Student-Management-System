require('dotenv').config();
require('express-async-errors');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const prisma = require('./lib/prisma');
const makeRouter = require('./routes/crudFactory');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001']
}));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'EduManage API' }));

app.use('/api/students', makeRouter(prisma.student,
  ['admissionNo','firstName','lastName','email','phone','className','section','dateOfBirth']));
app.use('/api/teachers', makeRouter(prisma.teacher,
  ['employeeNo','name','email','phone','subject']));
app.use('/api/attendance', makeRouter(prisma.attendance,
  ['studentId','date','status','remarks']));
app.use('/api/exams', makeRouter(prisma.exam,
  ['title','subject','className','examDate','maxMarks']));
app.use('/api/fees', makeRouter(prisma.fee,
  ['studentId','title','amount','dueDate','status','paidAt']));

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(errorHandler);

const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`EduManage API running on http://localhost:${port}`));

process.on('SIGINT', async () => { await prisma.$disconnect(); process.exit(0); });
