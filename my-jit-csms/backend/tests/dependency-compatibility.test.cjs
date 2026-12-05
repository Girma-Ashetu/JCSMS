const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Exercise real routers with a controlled database adapter; never use production data.
process.env.JWT_SECRET = 'test-only-secret-for-dependency-compatibility-checks';
const { pool } = require('../config/db');
let server, base, passwordHash;
const queries = [];
pool.query = async (sql, params) => {
  queries.push({ sql, params });
  if (sql.startsWith('SELECT * FROM users')) return [[{
    id: 1, username: 'test-student', name: 'Test Student', role: 'Student',
    email: 'student@example.test', password_hash: passwordHash,
  }]];
  if (sql.startsWith('SELECT * FROM schedules')) return [[]];
  return [{ affectedRows: 1 }];
};

before(async () => {
  passwordHash = await bcrypt.hash('test-password-only', 4);
  const app = express();
  app.use(express.json());
  const fs = require('node:fs');
  const path = require('node:path');
  for (const file of fs.readdirSync(path.join(__dirname, '../routes'))) {
    if (file.endsWith('.js')) app.use(`/api/${file.slice(0, -3)}`, require(`../routes/${file}`));
  }
  app.use((req, res) => res.sendStatus(404));
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await new Promise(resolve => server.close(resolve));
  await pool.end();
});
const login = body => fetch(`${base}/api/auth/login`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});

test('login validates credentials and issues a usable JWT', async () => {
  assert.equal((await login({})).status, 400);
  assert.equal((await login({ username: 'test-student', password: 'wrong' })).status, 401);
  const response = await login({ username: 'test-student', password: 'test-password-only' });
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(jwt.verify(data.token, process.env.JWT_SECRET).role, 'Student');
  assert.equal(data.user.password_hash, undefined);
});

test('schedule routes enforce authentication and keep student queries published-only', async () => {
  assert.equal((await fetch(`${base}/api/schedules`)).status, 401);
  assert.equal((await fetch(`${base}/api/schedules`, { headers: { Authorization: 'Bearer invalid' } })).status, 401);
  const token = jwt.sign({ id: 1, role: 'Student' }, process.env.JWT_SECRET);
  const response = await fetch(`${base}/api/schedules?search=engineering&semester=1`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), []);
  const query = queries.findLast(q => q.sql.startsWith('SELECT * FROM schedules'));
  assert.match(query.sql, /status = 'Published'/);
  assert.ok(query.params.includes('%engineering%'));
  assert.ok(query.params.includes('1'));
});

test('registration rejects elevated roles without writing a user', async () => {
  const count = queries.length;
  const response = await fetch(`${base}/api/auth/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test', username: 'test', email: 'test@example.test', password: 'test-only-password', role: 'Admin' }),
  });
  assert.equal(response.status, 400);
  assert.equal(queries.length, count);
});
