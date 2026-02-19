const mongoose = require('mongoose');

const stageSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
			unique: true,
		},
		order: {
			type: Number,
			required: true,
			unique: true,
		},
		requiredDocuments: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: 'DocumentTemplate',
			},
		],
	},
	{
		timestamps: true,
	},
);

module.exports = mongoose.model('Stage', stageSchema);
