import test from 'node:test';
import assert from 'node:assert/strict';
import { getHealth } from '../server/controllers/healthController.js';

test('hosting health check rejects traffic when the database is disconnected', () => {
  let status, body;
  const response = {
    status(value) { status = value; return this; },
    json(value) { body = value; },
  };
  getHealth({}, response);
  assert.equal(status, 503);
  assert.equal(body.success, false);
  assert.equal(body.data.database, 'disconnected');
});
