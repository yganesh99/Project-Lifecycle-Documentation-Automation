const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const documentGenerator = require('../services/documentGenerator');
const mongoose = require('mongoose');
const adminAuth = require('../middleware/adminAuth');

// Apply auth to all routes? Or just GET?
// "Admin APIs" implies admin usage. Project creation might be public or internal tool.
// Let's protect everything for now as per requirement "Auth middleware (admin-only)" under EPIC 7.
router.use(adminAuth);

// GET /projects
router.get('/', async (req, res) => {
	try {
		const projects = await Project.find().sort('-createdAt');
		res.json(projects);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

// GET /projects/:id
router.get('/:id', async (req, res) => {
	try {
		const project = await Project.findById(req.params.id)
			.populate('stages')
			.populate({
				path: 'members.role',
				model: 'Role',
			})
			.populate('documents');

		if (!project)
			return res.status(404).json({ error: 'Project not found' });
		res.json(project);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

// GET /projects/:id/documents
router.get('/:id/documents', async (req, res) => {
	try {
		const project = await Project.findById(req.params.id).populate(
			'documents',
		);
		if (!project)
			return res.status(404).json({ error: 'Project not found' });
		res.json(project.documents);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

// POST /projects
router.post('/', async (req, res) => {
	let session;
	try {
		session = await mongoose.startSession();
		session.startTransaction();

		const { name, description, members, startDate } = req.body;

		if (!name) {
			throw new Error('Project name is required');
		}

		const project = new Project({
			name,
			description,
			members: members || [],
			startDate: startDate || new Date(),
		});

		await project.save({ session });

		// Execute document generation within the same transaction
		await documentGenerator.generateDocumentsForProject(project, session);

		await session.commitTransaction();
		res.status(201).json(project);
	} catch (error) {
		if (session) await session.abortTransaction();
		console.error('Project creation failed:', error);
		res.status(500).json({ error: error.message });
	} finally {
		if (session) session.endSession();
	}
});

module.exports = router;
