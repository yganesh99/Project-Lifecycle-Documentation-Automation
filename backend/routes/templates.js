const express = require('express');
const router = express.Router();
const DocumentTemplate = require('../models/DocumentTemplate');
const adminAuth = require('../middleware/adminAuth');

router.use(adminAuth);

// GET /templates
router.get('/', async (req, res) => {
	try {
		const templates = await DocumentTemplate.find();
		res.json(templates);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

// POST /templates
router.post('/', async (req, res) => {
	try {
		const { name, driveFileId, placeholders, responsibleRole } = req.body;
		const template = new DocumentTemplate({
			name,
			driveFileId,
			placeholders,
			responsibleRole,
		});
		await template.save();
		res.status(201).json(template);
	} catch (error) {
		res.status(400).json({ error: error.message });
	}
});

module.exports = router;
