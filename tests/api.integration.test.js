import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcrypt";

process.env.JWT_SECRET ||= "phase-15-integration-test-secret";

const runId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const emails = {
  student: `phase15-student-${runId}@example.com`,
  second: `phase15-second-${runId}@example.com`,
  admin: `phase15-admin-${runId}@example.com`,
};
const password = "Phase15Pass!";
const experimentId = `phase15-${runId}`;
const createdUserIds = [];
let server;
let baseUrl;
let studentToken;
let adminToken;
let seededExperimentId;
let app;
let connectDatabase;
let disconnectDatabase;
let Experiment;
let Progress;
let QuizAttempt;
let fixtureQuestions;
let User;
const fixtureIds = [];

async function api(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  return { status: response.status, body: await response.json() };
}

function json(method, body, token) {
  return {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  };
}

before(async () => {
  ({ default: app } = await import("../server/app.js"));
  ({ connectDatabase, disconnectDatabase } = await import("../server/config/database.js"));
  ({ default: Experiment } = await import("../server/models/Experiment.js"));
  ({ default: Progress } = await import("../server/models/Progress.js"));
  ({ default: User } = await import("../server/models/User.js"));
  ({ default: QuizAttempt } = await import("../server/models/QuizAttempt.js"));
  await connectDatabase();
  await QuizAttempt.init();
  // Isolated fixtures make this suite independent of a manually seeded catalog.
  const { experiments: fixtures } = await import("../src/data/experiments.js");
  const { quizQuestions } = await import("../src/data/quizQuestions.js");
  fixtureQuestions = quizQuestions.pendulum.questions;
  for (const [index, fixture] of fixtures.slice(0, 4).entries()) {
    const doc = await Experiment.create({ ...fixture, id: `test-fixture-${runId}-${index}`, quiz: { questions: quizQuestions[fixture.id].questions } });
    fixtureIds.push(doc._id);
  }
  const admin = await User.create({
    name: "Phase 15 Admin",
    email: emails.admin,
    passwordHash: await bcrypt.hash(password, 4),
    role: "admin",
  });
  createdUserIds.push(admin._id);
  server = await new Promise((resolve) => {
    const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  await Progress.deleteMany({ user: { $in: createdUserIds } });
  await QuizAttempt.deleteMany({ user: { $in: createdUserIds } });
  await Experiment.deleteOne({ id: experimentId });
  await Experiment.deleteMany({ _id: { $in: fixtureIds } });
  await User.deleteMany({ email: { $in: Object.values(emails) } });
  if (server) await new Promise((resolve) => server.close(resolve));
  await disconnectDatabase();
});

test("health and public experiment endpoints respond", async () => {
  const health = await api("/health");
  assert.equal(health.status, 200);
  assert.equal(health.body.data.database, "connected");

  const experiments = await api("/experiments");
  assert.equal(experiments.status, 200);
  assert.ok(experiments.body.data.length >= 4);
  seededExperimentId = `test-fixture-${runId}-0`;
  assert.equal((await api(`/experiments/${seededExperimentId}`)).status, 200);
  assert.equal((await api("/experiments/missing")).status, 404);
  assert.ok(experiments.body.data.every(item => item.quiz.questions.every(q => !("answer" in q))));
});

test("invalid JSON and registration input return 400", async () => {
  const malformed = await api("/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{",
  });
  assert.equal(malformed.status, 400);
  assert.equal(
    (await api("/auth/register", json("POST", { name: "A", email: "bad", password: "short" }))).status,
    400,
  );
});

test("authentication hashes passwords, rejects duplicates, and protects sessions", async () => {
  const registration = await api(
    "/auth/register",
    json("POST", { name: "Phase 15 Student", email: emails.student, password, role: "admin" }),
  );
  assert.equal(registration.status, 201);
  assert.equal(registration.body.data.user.role, "student");
  createdUserIds.push(registration.body.data.user.id);
  assert.equal(typeof registration.body.data.token, 'string');
  const registeredSession = await api('/auth/me', {headers:{Authorization:`Bearer ${registration.body.data.token}`}});
  assert.equal(registeredSession.status, 200);
  assert.equal(registeredSession.body.data.user.email, emails.student);

  const stored = await User.findById(registration.body.data.user.id).select("+passwordHash");
  assert.notEqual(stored.passwordHash, password);
  assert.match(stored.passwordHash, /^\$2[aby]\$/);
  assert.equal(await bcrypt.compare(password, stored.passwordHash), true);
  assert.equal(JSON.stringify(registration.body).includes("passwordHash"), false);

  assert.equal(
    (await api("/auth/register", json("POST", { name: "Duplicate", email: emails.student, password }))).status,
    409,
  );
  assert.equal(
    (await api("/auth/login", json("POST", { email: emails.student, password: "WrongPass123!" }))).status,
    401,
  );

  const login = await api("/auth/login", json("POST", { email: emails.student, password }));
  assert.equal(login.status, 200);
  studentToken = login.body.data.token;
  assert.equal((await api("/auth/me")).status, 401);
  assert.equal((await api("/auth/me", { headers: { Authorization: "Bearer invalid" } })).status, 401);
  assert.equal(
    (await api("/auth/me", { headers: { Authorization: `Bearer ${studentToken}` } })).body.data.user.email,
    emails.student,
  );
});

test("progress validates scores, increments attempts, and remains user-specific", async () => {
  assert.equal(
    (await api("/admin/students", { headers: { Authorization: `Bearer ${studentToken}` } })).status,
    403,
  );
  assert.equal(
    (await api("/progress", json("POST", { experimentId: seededExperimentId, score: 101 }, studentToken))).status,
    400,
  );
  assert.equal(
    (await api("/progress", json("POST", { experimentId: "missing", requestId: `missing-${runId}`, answers: {} }, studentToken))).status,
    404,
  );

  const quiz = await api(`/quizzes/${seededExperimentId}`, { headers: { Authorization: `Bearer ${studentToken}` } });
  assert.equal(quiz.status, 200);
  assert.ok(quiz.body.data.questions.every(q => !("answer" in q)));
  for (const [attempt, correct] of [[1, 2], [2, 4]]) {
    const answers = Object.fromEntries(fixtureQuestions.map((q, i) => [q.id, i < correct ? q.answer : (q.answer + 1) % q.options.length]));
    const payload = { experimentId: seededExperimentId, requestId: `science-${runId}-${attempt}`, answers, score: 0 };
    const saved = await api("/progress", json("POST", payload, studentToken));
    assert.equal(saved.status, 201);
    assert.equal(saved.body.data.attempt.percentage, correct / 4 * 100);
    const duplicate = await api(`/quizzes/${seededExperimentId}/attempts`, json("POST", payload, studentToken));
    assert.equal(duplicate.status, 201);
    assert.equal(duplicate.body.data.attempt._id, saved.body.data.attempt._id);
  }
  const dashboard = await api("/progress/dashboard", {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert.equal(dashboard.body.data.completedExperiments, 1);
  assert.equal(dashboard.body.data.averageScore, 100);
  assert.equal(dashboard.body.data.recentActivity[0].attempts, 2);

  const second = await api(
    "/auth/register",
    json("POST", { name: "Second Student", email: emails.second, password }),
  );
  createdUserIds.push(second.body.data.user.id);
  const secondLogin = await api("/auth/login", json("POST", { email: emails.second, password }));
  const emptyDashboard = await api("/progress/dashboard", {
    headers: { Authorization: `Bearer ${secondLogin.body.data.token}` },
  });
  assert.equal(emptyDashboard.body.data.completedExperiments, 0);
});

test("admin CRUD supports partial updates and reports omit password hashes", async () => {
  const login = await api("/auth/login", json("POST", { email: emails.admin, password }));
  adminToken = login.body.data.token;
  const authHeader = { Authorization: `Bearer ${adminToken}` };
  const created = await api(
    "/admin/experiments",
    json("POST", {
      id: experimentId,
      title: "Phase 15 Experiment",
      subject: "Physics",
      category: "Mechanics",
      symbol: "T",
      tone: "blue",
      duration: "5 min",
      description: "Temporary test record",
      objective: "Verify CRUD",
      equipment: "Test fixture",
    }, adminToken),
  );
  assert.equal(created.status, 201);

  const updated = await api(
    `/admin/experiments/${experimentId}`,
    json("PATCH", { title: "Updated Phase 15 Experiment" }, adminToken),
  );
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.title, "Updated Phase 15 Experiment");
  assert.equal((await api(`/admin/experiments/${experimentId}`, json("PATCH", {}, adminToken))).status, 400);

  const students = await api("/admin/students", { headers: authHeader });
  assert.equal(students.status, 200);
  assert.ok(students.body.data.some((student) => student.email === emails.student));
  assert.equal(JSON.stringify(students.body).includes("passwordHash"), false);
  assert.equal((await api("/admin/progress", { headers: authHeader })).status, 200);
  assert.equal((await api("/admin/performance", { headers: authHeader })).status, 200);
  assert.equal(
    (await api(`/admin/experiments/${experimentId}`, { method: "DELETE", headers: authHeader })).status,
    200,
  );
});

test("quiz routes require authentication and unknown routes return 404", async () => {
  assert.equal((await api("/quizzes")).status, 401);
  assert.equal((await api("/quizzes", { headers: { Authorization: `Bearer ${studentToken}` } })).status, 200);
  assert.equal((await api("/definitely-missing")).status, 404);
});
