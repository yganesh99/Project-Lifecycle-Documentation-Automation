const express = require('express');
const router = express.Router();
const Stage = require('../models/Stage');

// GET /stages
router.get('/', async (req, res) => {
	try {
		const stages = await Stage.find()
			.sort('order')
			.populate('requiredDocuments');
		res.json(stages);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

// POST /stages
router.post('/', async (req, res) => {
	try {
		const { name, order, requiredDocuments } = req.body;
		const stage = new Stage({ name, order, requiredDocuments });
		await stage.save();
		res.status(201).json(stage);
	} catch (error) {
		res.status(400).json({ error: error.message });
	}
});

// PUT /stages/:id
router.put('/:id', async (req, res) => {
	try {
		const { name, order, requiredDocuments } = req.body;
		const stage = await Stage.findByIdAndUpdate(
			req.params.id,
			{ name, order, requiredDocuments },
			{ new: true, runValidators: true },
		);
		if (!stage) return res.status(404).json({ error: 'Stage not found' });
		res.json(stage);
	} catch (error) {
		res.status(400).json({ error: error.message });
	}
});

// DELETE /stages/:id
router.delete('/:id', async (req, res) => {
	try {
		const stage = await Stage.findByIdAndDelete(req.params.id);
		if (!stage) return res.status(404).json({ error: 'Stage not found' });
		res.json({ message: 'Stage deleted' });
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

module.exports = router;
