import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';

process.env.JWT_SECRET ||= 'learning-validation-test-secret';

const run = `learning-validation-${Date.now()}-${Math.random().toString(16).slice(2)}`;
const email = `${run}@example.com`;
const password = 'ValidationPass123!';
let server, base, db, User, ReportContact, userId, token;
const createdIds = [];

async function api(path, body, method = 'POST', authorization = token) {
  const response = await fetch(base + path, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(authorization ? { authorization: `Bearer ${authorization}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { status: response.status, body: await response.json() };
}

before(async () => {
  db = await import('../server/config/database.js');
  await db.connectDatabase();
  ({ default: User } = await import('../server/models/User.js'));
  ({ ReportContact } = await import('../server/models/Learning.js'));
  const user = await User.create({ name: 'Validation student', email, passwordHash: await bcrypt.hash(password, 4) });
  userId = user._id;
  createdIds.push(userId);
  const { default: app } = await import('../server/app.js');
  server = await new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  base = `http://127.0.0.1:${server.address().port}/api`;
  const login = await api('/auth/login', { email, password });
  assert.equal(login.status, 200);
  token = login.body.data.token;
});

after(async () => {
  if (ReportContact && userId) await ReportContact.deleteMany({ user: userId });
  if (User && createdIds.length) await User.deleteMany({ _id: { $in: createdIds } });
  if (server) await new Promise(resolve => server.close(resolve));
  if (db) await db.disconnectDatabase();
});

test('registration rejects non-string names as validation errors', async () => {
  for (const name of [123, true, {}, ['Student'], null, '', '   ']) {
    const response = await api('/auth/register', { name, email: `new-${email}`, password });
    assert.equal(response.status, 400, `name ${JSON.stringify(name)} should be rejected`);
    assert.equal(response.body.error, 'A valid name is required');
  }
});

test('new passwords cannot exceed the bcrypt byte limit', async () => {
  for (const longPassword of ['a'.repeat(73), '🔐'.repeat(19)]) {
    const response = await api('/auth/register', { name: 'Boundary student', email: `new-${email}`, password: longPassword });
    if (response.status === 201) createdIds.push(response.body.data.user.id);
    assert.equal(response.status, 400);
    assert.match(response.body.error, /72 UTF-8 bytes/);
  }
  const boundaryPassword = '🔐'.repeat(18);
  const boundaryEmail = `boundary-${email}`;
  const registration = await api('/auth/register', { name: 'Boundary student', email: boundaryEmail, password: boundaryPassword });
  if (registration.status === 201) createdIds.push(registration.body.data.user.id);
  assert.equal(registration.status, 201);
  assert.equal((await api('/auth/login', { email: boundaryEmail, password: boundaryPassword })).status, 200);
});

test('contact input is normalized and malformed IDs return 400', async () => {
  const contact = await api('/learning/contacts', { name: '  Teacher  ', email: '  TEACHER@example.com  ' });
  assert.equal(contact.status, 201);
  assert.equal(contact.body.data.name, 'Teacher');
  assert.equal(contact.body.data.email, 'teacher@example.com');
  for (const id of ['not-an-id', '123', 'z'.repeat(24)]) {
    assert.equal((await api(`/learning/contacts/${id}`, undefined, 'DELETE')).status, 400);
  }
  assert.equal((await api(`/learning/contacts/${contact.body.data._id}`, undefined, 'DELETE')).status, 200);
});
