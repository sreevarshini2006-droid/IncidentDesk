import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { canMove } from '../src/statusRules.js';

test('status follows the workflow', () => {
  assert.ok(canMove('Open', 'In Progress'));
  assert.ok(!canMove('Open', 'Resolved'));
});
test('incidents require login', async () => {
  await request(app).get('/api/incidents').expect(401);
});
test('register rejects a short password', async () => {
  await request(app).post('/api/auth/register').send({ email: 'a@b.co', password: '123' }).expect(400);
});
