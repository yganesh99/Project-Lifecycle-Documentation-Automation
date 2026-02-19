const mongoose = require('mongoose');

const documentTemplateSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
		},
		driveFileId: {
			type: String,
			required: true,
		},
		placeholders: [
			{
				type: String,
				trim: true,
			},
		],
		responsibleRole: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Role',
		},
	},
	{
		timestamps: true,
	},
);

module.exports = mongoose.model('DocumentTemplate', documentTemplateSchema);
