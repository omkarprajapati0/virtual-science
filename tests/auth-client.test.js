import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { apiRequest } from '../src/lib/api.js';
import { getToken, saveToken, clearToken, subscribeAuth } from '../src/lib/authStorage.js';
import { readAssessmentDraft, writeAssessmentDraft } from '../src/lib/assessmentDraft.js';
const originalFetch = globalThis.fetch;
let events, storage;
function setup() {
  events = new EventTarget(); storage = new Map();
  globalThis.window = { localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) }, dispatchEvent: event => events.dispatchEvent(event), addEventListener: (...args) => events.addEventListener(...args), removeEventListener: (...args) => events.removeEventListener(...args) };
  saveToken('saved-session');
}
afterEach(() => { globalThis.fetch = originalFetch; delete globalThis.window; });
test('network failures and HTML responses do not delete the saved login', async () => {
  setup(); globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
  await assert.rejects(apiRequest('/auth/me'), /Cannot connect/); assert.equal(getToken(), 'saved-session');
  globalThis.fetch = async () => new Response('<html>not an API</html>', {status:200});
  await assert.rejects(apiRequest('/auth/me'), /instead of the account server/); assert.equal(getToken(), 'saved-session');
});
test('an unconfigured Pages build does not send account credentials to the static host', async () => {
  setup(); window.location = {hostname:'omkarprajapati0.github.io'};
  let called = false; globalThis.fetch = async () => {called = true; throw new Error('Must not send');};
  await assert.rejects(apiRequest('/auth/register', {method:'POST',body:JSON.stringify({password:'test-only-password'})}), /Accounts are not connected/);
  assert.equal(called,false); assert.equal(getToken(),'saved-session');
});
test('temporary gateway errors preserve the session and explain retrying', async () => {
  setup(); globalThis.fetch = async () => new Response('<html>Unavailable</html>', {status:503});
  await assert.rejects(apiRequest('/auth/me'), /temporarily unavailable/);
  assert.equal(getToken(),'saved-session');
});
test('only an authenticated 401 invalidates the matching current session', async () => {
  setup(); globalThis.fetch = async () => new Response(JSON.stringify({ success:false,error:'Token expired' }), {status:401});
  await assert.rejects(apiRequest('/auth/me'), /Token expired/); assert.equal(getToken(),null);
  saveToken('new-session'); await assert.rejects(apiRequest('/auth/login', {method:'POST'})); assert.equal(getToken(),'new-session');
  globalThis.fetch = async () => { saveToken('newer-session'); return new Response(JSON.stringify({success:false,error:'Old token expired'}), {status:401}); };
  await assert.rejects(apiRequest('/auth/me')); assert.equal(getToken(),'newer-session');
});
test('auth subscribers follow login and logout changes', () => {
  setup();let count=0;const unsubscribe=subscribeAuth(()=>count++);saveToken('other');clearToken();assert.equal(count,2);unsubscribe();saveToken('last');assert.equal(count,2);
});
test('saved quiz answers restore by account and preserve an in-flight request ID', () => {
  const data=new Map(), session={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const questions=[{id:'a',options:['one','two']}];
  writeAssessmentDraft(session,'student-1:quiz',{requestId:'a-valid-request-id',answers:{a:1},index:99,pending:true});
  const draft=readAssessmentDraft(session,'student-1:quiz',questions);assert.deepEqual(draft,{requestId:'a-valid-request-id',answers:{a:1},index:0,pending:true});
  assert.deepEqual(readAssessmentDraft(session,'student-2:quiz',questions).answers,{});
  data.set('bad','not json');assert.deepEqual(readAssessmentDraft(session,'bad',questions).answers,{});
});
