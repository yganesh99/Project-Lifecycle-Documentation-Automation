const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../index');
const Stage = require('../models/Stage');
const DocumentTemplate = require('../models/DocumentTemplate');
const Project = require('../models/Project');

// Mock googleDriveService
jest.mock('../services/googleDriveService', () => ({
	copyFile: jest.fn().mockResolvedValue('mock_drive_file_id_generated'),
	generateWebViewLink: jest.fn().mockResolvedValue('https://mock.drive.link'),
	replaceTextInFile: jest.fn().mockResolvedValue(),
	addPermission: jest.fn().mockResolvedValue(),
}));

// Mock emailService
jest.mock('../services/emailService', () => ({
	sendEmail: jest.fn().mockResolvedValue({ messageId: 'mock-email' }),
}));

const googleDriveService = require('../services/googleDriveService');
const emailService = require('../services/emailService');

let replSet;

beforeAll(async () => {
	try {
		replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
		const uri = replSet.getUri();
		await mongoose.disconnect(); // Disconnect existing connection from index.js
		await mongoose.connect(uri);
	} catch (error) {
		console.error('Error setting up test database:', error);
		throw error;
	}
}, 60000);

afterAll(async () => {
	await mongoose.disconnect();
	if (replSet) await replSet.stop();
}, 60000);

afterEach(async () => {
	if (mongoose.connection.readyState === 1) {
		const collections = mongoose.connection.collections;
		for (const key in collections) {
			await collections[key].deleteMany();
		}
	}
	jest.clearAllMocks();
}, 60000);

describe('POST /projects', () => {
	it('should create a project and generate documents', async () => {
		// 1. Setup Test Data
		const template = new DocumentTemplate({
			name: 'Project Charter',
			driveFileId: 'template_123',
			placeholders: ['{{ProjectName}}'],
		});
		await template.save();

		const stage = new Stage({
			name: 'Initiation',
			order: 1,
			requiredDocuments: [template._id],
		});
		await stage.save();

		// 2. Make Request
		const res = await request(app)
			.post('/projects')
			.set('X-Admin-API-Key', 'secret-admin-key')
			.send({
				name: 'New Website Launch',
				description: 'Redesign connection',
				startDate: new Date(),
				members: [],
			});

		// 3. Assertions
		if (res.status !== 201) {
			console.error(
				'Test Failed with status:',
				res.status,
				'Body:',
				JSON.stringify(res.body, null, 2),
			);
		}
		expect(res.status).toBe(201);
		expect(res.body.name).toBe('New Website Launch');

		// Check Database
		const project = await Project.findById(res.body._id).populate(
			'documents',
		);
		expect(project).toBeTruthy();
		expect(project.documents.length).toBe(1);
		expect(project.documents[0].status).toBe('Pending');
		expect(project.documents[0].driveFileId).toBe(
			'mock_drive_file_id_generated',
		);

		// Verify Mock Calls
		expect(googleDriveService.copyFile).toHaveBeenCalledWith(
			'template_123',
			'New Website Launch - Project Charter',
		);
		expect(googleDriveService.replaceTextInFile).toHaveBeenCalledWith(
			'mock_drive_file_id_generated',
			expect.objectContaining({
				'{{ProjectName}}': 'New Website Launch',
			}),
		);
	}, 30000); // 30s test timeout

	it('should fail if name is missing', async () => {
		const res = await request(app)
			.post('/projects')
			.set('X-Admin-API-Key', 'secret-admin-key')
			.send({
				description: 'Missing name',
			});

		expect(res.status).toBe(500);
	});
});
