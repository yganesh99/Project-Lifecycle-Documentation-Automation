const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
			unique: true,
		},
		responsibilities: {
			type: String,
			trim: true,
		},
		defaultEmail: {
			type: String,
			trim: true,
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

module.exports = mongoose.model('Role', roleSchema);
