const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../index');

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

describe('Roles API', () => {
	it('should create and fetch roles', async () => {
		const res = await request(app)
			.post('/roles')
			.send({ name: 'Project Manager', defaultEmail: 'pm@example.com' });

		expect(res.status).toBe(201);
		expect(res.body.name).toBe('Project Manager');

		const listRes = await request(app).get('/roles');
		expect(listRes.status).toBe(200);
		expect(listRes.body.length).toBe(1);
	});

	it('should deactivate a role', async () => {
		const createRes = await request(app)
			.post('/roles')
			.send({ name: 'Dev', defaultEmail: 'dev@example.com' });
		const id = createRes.body._id;

		const delRes = await request(app).delete(`/roles/${id}`);
		expect(delRes.status).toBe(200);

		const listRes = await request(app).get('/roles');
		expect(listRes.body.length).toBe(0); // Should be empty as we fetch isActive: true
	});
});

describe('Stages API', () => {
	it('should create and fetch stages', async () => {
		const res = await request(app)
			.post('/stages')
			.send({ name: 'Plan', order: 1 });

		expect(res.status).toBe(201);

		const listRes = await request(app).get('/stages');
		expect(listRes.status).toBe(200);
		expect(listRes.body[0].name).toBe('Plan');
	});
});
