process.env.JWT_SECRET = 'test_secret';
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');

let mongo, reporter, rescuer, other, caseId;
const auth = (t) => ({ Authorization: `Bearer ${t}` });
const signup = async (name, role) =>
  (await request(app).post('/api/auth/register').send({ name, email: `${name}@test.com`, password: 'secret123', role })).body;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  reporter = await signup('rita', 'reporter');
  rescuer = await signup('ravi', 'rescuer');
  other = await signup('omar', 'rescuer');
});
afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });

const valid = { animalType: 'Owl', description: 'Injured wing near the school', location: 'Baner, Pune', urgency: 'High' };

describe('Auth', () => {
  test('register returns token and hides password', async () => {
    expect(reporter.token).toBeDefined();
    expect(reporter.user.password).toBeUndefined();
  });
  test('duplicate email -> 409', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'rita', email: 'rita@test.com', password: 'secret123' });
    expect(res.status).toBe(409);
  });
  test('weak password -> 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'x', email: 'x@test.com', password: '1' });
    expect(res.status).toBe(400);
  });
  test('wrong password -> 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'rita@test.com', password: 'nope123' });
    expect(res.status).toBe(401);
  });
});

describe('Cases', () => {
  test('requires login', async () => {
    expect((await request(app).get('/api/cases')).status).toBe(401);
  });
  test('rescuer cannot report', async () => {
    const res = await request(app).post('/api/cases').set(auth(rescuer.token)).send(valid);
    expect(res.status).toBe(403);
  });
  test('invalid report -> 400', async () => {
    const res = await request(app).post('/api/cases').set(auth(reporter.token)).send({ animalType: 'Owl' });
    expect(res.status).toBe(400);
  });
  test('reporter creates case', async () => {
    const res = await request(app).post('/api/cases').set(auth(reporter.token)).send(valid);
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('Reported');
    caseId = res.body._id;
  });
  test('filter by urgency', async () => {
    const res = await request(app).get('/api/cases?urgency=Low').set(auth(rescuer.token));
    expect(res.body).toHaveLength(0);
  });
  test('rescuer accepts; second rescuer cannot', async () => {
    expect((await request(app).patch(`/api/cases/${caseId}/accept`).set(auth(rescuer.token))).status).toBe(200);
    expect((await request(app).patch(`/api/cases/${caseId}/accept`).set(auth(other.token))).status).toBe(400);
  });
  test('only assigned rescuer updates status', async () => {
    const res = await request(app).patch(`/api/cases/${caseId}/status`).set(auth(other.token)).send({ status: 'Rescued' });
    expect(res.status).toBe(403);
  });
  test('cannot skip a status', async () => {
    const res = await request(app).patch(`/api/cases/${caseId}/status`).set(auth(rescuer.token)).send({ status: 'Released' });
    expect(res.status).toBe(400);
  });
  test('full flow reaches Released', async () => {
    await request(app).patch(`/api/cases/${caseId}/status`).set(auth(rescuer.token)).send({ status: 'Rescued' });
    const res = await request(app).patch(`/api/cases/${caseId}/status`).set(auth(rescuer.token)).send({ status: 'Released' });
    expect(res.body.status).toBe('Released');
  });
  test('bad id -> 400, unknown id -> 404', async () => {
    expect((await request(app).get('/api/cases/abc').set(auth(reporter.token))).status).toBe(400);
    expect((await request(app).get('/api/cases/64b000000000000000000000').set(auth(reporter.token))).status).toBe(404);
  });
});
