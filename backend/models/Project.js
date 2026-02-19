const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
		},
		description: {
			type: String,
			trim: true,
		},
		status: {
			type: String,
			enum: ['Active', 'Completed', 'Archived'],
			default: 'Active',
		},
		startDate: {
			type: Date,
			default: Date.now,
		},
		stages: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: 'Stage',
			},
		],
		members: [
			{
				role: {
					type: mongoose.Schema.Types.ObjectId,
					ref: 'Role',
				},
				email: {
					type: String,
					required: true,
					trim: true,
				},
			},
		],
		documents: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: 'ProjectDocument',
			},
		],
	},
	{
		timestamps: true,
	},
);

projectSchema.index({ status: 1 });

module.exports = mongoose.model('Project', projectSchema);
