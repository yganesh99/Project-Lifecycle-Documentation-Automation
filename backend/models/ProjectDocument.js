const mongoose = require('mongoose');

const projectDocumentSchema = new mongoose.Schema(
	{
		project: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Project',
			required: true,
		},
		template: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'DocumentTemplate',
			required: true,
		},
		status: {
			type: String,
			enum: ['Pending', 'In Progress', 'Completed', 'Overdue'],
			default: 'Pending',
		},
		driveFileId: {
			type: String,
		},
		webViewLink: {
			type: String,
		},
		assignedToEmail: {
			type: String,
			trim: true,
		},
		assignedToRole: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Role',
		},
		dueDate: {
			type: Date,
		},
		reminderSentCount: {
			type: Number,
			default: 0,
		},
		lastReminderSentAt: {
			type: Date,
		},
	},
	{
		timestamps: true,
	},
);

projectDocumentSchema.index({ project: 1 });
projectDocumentSchema.index({ status: 1 });
projectDocumentSchema.index({ dueDate: 1 });

module.exports = mongoose.model('ProjectDocument', projectDocumentSchema);
