require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const projectRoutes = require('./routes/projects');
const roleRoutes = require('./routes/roles');
const stageRoutes = require('./routes/stages');
const reminderRuleRoutes = require('./routes/reminderRules');
const templateRoutes = require('./routes/templates');
const { startJob } = require('./jobs/reminderJob');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

// Routes
app.use('/projects', projectRoutes);
app.use('/roles', roleRoutes);
app.use('/stages', stageRoutes);
app.use('/reminder-rules', reminderRuleRoutes);
app.use('/templates', templateRoutes);

// Start Jobs
if (process.env.NODE_ENV !== 'test') {
	startJob();
}

// Health Check
app.get('/health', (req, res) => {
	res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

// Error Handler (must be last)
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
	mongoose
		.connect(
			process.env.MONGODB_URI ||
				'mongodb://localhost:27017/project-tracker',
		)
		.then(() => {
			console.log('Connected to MongoDB');
			app.listen(PORT, () => {
				console.log(`Server running on port ${PORT}`);
			});
		})
		.catch((err) => {
			console.error('MongoDB connection error:', err);
		});
}

module.exports = app;
