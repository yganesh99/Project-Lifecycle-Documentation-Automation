const express = require('express');
const router = express.Router();
const Role = require('../models/Role');

// GET /roles
router.get('/', async (req, res) => {
	try {
		const roles = await Role.find({ isActive: true });
		res.json(roles);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

// POST /roles
router.post('/', async (req, res) => {
	try {
		const { name, responsibilities, defaultEmail } = req.body;
		const role = new Role({ name, responsibilities, defaultEmail });
		await role.save();
		res.status(201).json(role);
	} catch (error) {
		res.status(400).json({ error: error.message });
	}
});

// PUT /roles/:id
router.put('/:id', async (req, res) => {
	try {
		const { name, responsibilities, defaultEmail } = req.body;
		const role = await Role.findByIdAndUpdate(
			req.params.id,
			{ name, responsibilities, defaultEmail },
			{ new: true, runValidators: true },
		);
		if (!role) return res.status(404).json({ error: 'Role not found' });
		res.json(role);
	} catch (error) {
		res.status(400).json({ error: error.message });
	}
});

// DELETE /roles/:id (Soft delete)
router.delete('/:id', async (req, res) => {
	try {
		const role = await Role.findByIdAndUpdate(
			req.params.id,
			{ isActive: false },
			{ new: true },
		);
		if (!role) return res.status(404).json({ error: 'Role not found' });
		res.json({ message: 'Role deactivated' });
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

module.exports = router;
