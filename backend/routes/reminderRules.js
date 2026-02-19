const express = require('express');
const router = express.Router();
const ReminderRule = require('../models/ReminderRule');

// GET /reminder-rules
router.get('/', async (req, res) => {
	try {
		const rules = await ReminderRule.find({ isActive: true });
		res.json(rules);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

// POST /reminder-rules
router.post('/', async (req, res) => {
	try {
		const { name, daysBeforeDue } = req.body;
		const rule = new ReminderRule({ name, daysBeforeDue });
		await rule.save();
		res.status(201).json(rule);
	} catch (error) {
		res.status(400).json({ error: error.message });
	}
});

// DELETE /reminder-rules/:id
router.delete('/:id', async (req, res) => {
	try {
		const rule = await ReminderRule.findByIdAndUpdate(
			req.params.id,
			{ isActive: false },
			{ new: true },
		);
		if (!rule) return res.status(404).json({ error: 'Rule not found' });
		res.json({ message: 'Rule deactivated' });
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

module.exports = router;
