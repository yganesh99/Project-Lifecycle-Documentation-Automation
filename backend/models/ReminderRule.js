const mongoose = require('mongoose');

const reminderRuleSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
		},
		daysBeforeDue: {
			type: Number,
			required: true,
		},
		isActive: {
			type: Boolean,
			default: true,
		},
	},
	{
		timestamps: true,
	},
);

module.exports = mongoose.model('ReminderRule', reminderRuleSchema);
