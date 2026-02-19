const FailedLog = require('../models/FailedLog');

// Centralized Error Handler
module.exports = async (err, req, res, next) => {
	console.error('Unhandled Error:', err);

	// Log to database if critical
	try {
		if (process.env.NODE_ENV !== 'test') {
			await FailedLog.create({
				type: 'OTHER',
				error: err.message,
				context: {
					url: req.originalUrl,
					method: req.method,
					body: req.body,
					user: req.user ? req.user.id : 'anonymous',
				},
			});
		}
	} catch (logError) {
		console.error('Failed to log error to DB:', logError);
	}

	res.status(500).json({
		error: 'Internal Server Error',
		message:
			process.env.NODE_ENV === 'development' ? err.message : undefined,
	});
};
