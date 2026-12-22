import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { canMove } from '../src/statusRules.js';
import mongoose from 'mongoose';
import { passwordWithinByteLimit } from '../src/routes/auth.js';
import { ownedStatusCountMatch } from '../src/routes/incidents.js';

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
test('passwords longer than 72 bytes are rejected', () => {
  assert.ok(passwordWithinByteLimit('x'.repeat(72)));
  assert.ok(!passwordWithinByteLimit('x'.repeat(73)));
  assert.ok(!passwordWithinByteLimit('é'.repeat(37)));
});
test('status count aggregation matches the logged-in user ObjectId', () => {
  const userId = new mongoose.Types.ObjectId();
  const match = ownedStatusCountMatch(userId.toString());
  assert.ok(match.createdBy instanceof mongoose.Types.ObjectId);
  assert.equal(match.createdBy.toString(), userId.toString());
});
