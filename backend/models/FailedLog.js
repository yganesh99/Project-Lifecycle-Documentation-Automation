const mongoose = require('mongoose');

const failedLogSchema = new mongoose.Schema(
	{
		type: {
			type: String,
			enum: ['EMAIL', 'DRIVE', 'JOB', 'OTHER'],
			required: true,
		},
		error: {
			type: String,
			required: true,
		},
		context: {
			type: mongoose.Schema.Types.Mixed,
		},
		retryCount: {
			type: Number,
			default: 0,
		},
		resolved: {
			type: Boolean,
			default: false,
		},
	},
	{
		timestamps: true,
	},
);

module.exports = mongoose.model('FailedLog', failedLogSchema);
