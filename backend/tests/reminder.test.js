const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../index');
const ReminderRule = require('../models/ReminderRule');
const ProjectDocument = require('../models/ProjectDocument');
const Project = require('../models/Project');
const DocumentTemplate = require('../models/DocumentTemplate');

// Mock email service
jest.mock('../services/emailService', () => ({
	sendEmail: jest.fn().mockResolvedValue({ messageId: 'mock-email' }),
}));

const emailService = require('../services/emailService');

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
	jest.clearAllMocks();
}, 60000);

describe('Reminder Rules CRM', () => {
	it('should create and fetch reminder rules', async () => {
		const res = await request(app)
			.post('/reminder-rules')
			.send({ name: 'Standard Reminder', daysBeforeDue: 7 });

		expect(res.status).toBe(201);
		expect(res.body.daysBeforeDue).toBe(7);

		const listRes = await request(app).get('/reminder-rules');
		expect(listRes.body.length).toBe(1);
	});
});

describe('Reminder Job Logic', () => {
	it('should trigger reminder if rule matches', async () => {
		const rule = new ReminderRule({
			name: '7 Days Before',
			daysBeforeDue: 7,
		});
		await rule.save();

		const template = new DocumentTemplate({
			name: 'Test Doc',
			driveFileId: '123',
		});
		await template.save();

		const project = new Project({ name: 'Test Project' });
		await project.save();

		const dueDate = new Date();
		dueDate.setDate(dueDate.getDate() + 7);

		const doc = new ProjectDocument({
			project: project._id,
			template: template._id,
			status: 'Pending',
			assignedToEmail: 'test@example.com',
			dueDate: dueDate,
			reminderSentCount: 0,
		});
		await doc.save();

		const { checkReminders } = require('../jobs/reminderJob');
		await checkReminders();

		const updatedDoc = await ProjectDocument.findById(doc._id);
		expect(updatedDoc.reminderSentCount).toBe(1);
		expect(emailService.sendEmail).toHaveBeenCalledWith(
			'test@example.com',
			expect.stringContaining('Reminder: Test Doc'),
			expect.any(String),
		);
	});

	it('should escalate if overdue', async () => {
		const template = new DocumentTemplate({
			name: 'Overdue Doc',
			driveFileId: '123',
		});
		await template.save();
		const project = new Project({ name: 'Test Project' });
		await project.save();

		const pastDate = new Date();
		pastDate.setDate(pastDate.getDate() - 2);

		const doc = new ProjectDocument({
			project: project._id,
			template: template._id,
			status: 'Pending',
			assignedToEmail: 'test@example.com',
			dueDate: pastDate,
		});
		await doc.save();

		const { checkReminders } = require('../jobs/reminderJob');
		await checkReminders();

		const updatedDoc = await ProjectDocument.findById(doc._id);
		expect(updatedDoc.status).toBe('Overdue');
		expect(emailService.sendEmail).toHaveBeenCalledWith(
			'manager@example.com',
			expect.stringContaining('OVERDUE'),
			expect.any(String),
		);
	});
});
