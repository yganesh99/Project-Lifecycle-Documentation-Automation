const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../index');
const Project = require('../models/Project');

// Reuse mocks
jest.mock('../services/googleDriveService', () => ({
	copyFile: jest.fn().mockResolvedValue('id'),
	generateWebViewLink: jest.fn().mockResolvedValue('link'),
	replaceTextInFile: jest.fn(),
	addPermission: jest.fn(),
}));
jest.mock('../services/emailService', () => ({
	sendEmail: jest.fn().mockResolvedValue({}),
}));

let replSet;

beforeAll(async () => {
	try {
		replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
		const uri = replSet.getUri();
		await mongoose.disconnect();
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
}, 60000);

describe('Admin APIs', () => {
	const adminKey = 'secret-admin-key';

	it('should reject requests without API key', async () => {
		const res = await request(app).get('/projects');
		expect(res.status).toBe(403);
	});

	it('should allow requests with API key', async () => {
		// Create project directly to test GET
		await Project.create({ name: 'Test Project' });

		const res = await request(app)
			.get('/projects')
			.set('X-Admin-API-Key', adminKey);

		expect(res.status).toBe(200);
		expect(res.body.length).toBe(1);
	});

	it('should fetch project details', async () => {
		const p = await Project.create({ name: 'Detail Project' });

		const res = await request(app)
			.get(`/projects/${p._id}`)
			.set('X-Admin-API-Key', adminKey);

		expect(res.status).toBe(200);
		expect(res.body.name).toBe('Detail Project');
	});
});
