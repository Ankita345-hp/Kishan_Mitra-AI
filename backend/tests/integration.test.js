import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { validateStartupEnv, env } from '../src/config/env.js';
import { initDatabase, closeDatabase } from '../src/database/db.js';
import { createApp } from '../src/app.js';
import { ensureDemoTomatoLeafImage } from '../src/assets/sampleDemoImage.js';

let server;
let baseUrl;
let authToken = '';
let actionPlanId = '';

before(async () => {
  // Use isolated test sqlite DB
  env.dataDir = path.resolve(process.cwd(), 'data-test');
  fs.mkdirSync(env.dataDir, { recursive: true });
  const testDbFile = path.join(env.dataDir, 'kisanmitra.sqlite');
  if (fs.existsSync(testDbFile)) fs.unlinkSync(testDbFile);

  validateStartupEnv();
  await initDatabase();
  const app = createApp();

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await closeDatabase();
  fs.rmSync(path.resolve(process.cwd(), 'data-test'), { recursive: true, force: true });
});

describe('KisanMitra AI End-to-End Backend Integration', () => {
  it('POST /auth/signup supports requests without the /api prefix', async () => {
    const res = await fetch(`${baseUrl}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.error, 'Validation failed');
  });

  it('POST /api/auth/demo provisions and authenticates the configured demo farmer', async () => {
    const previousDemoConfig = {
      enabled: env.demoLoginEnabled,
      email: env.demoEmail,
      password: env.demoPassword,
    };
    env.demoLoginEnabled = true;
    env.demoEmail = `demo_${Date.now()}@odisha.test`;
    env.demoPassword = 'demo-password-123';

    try {
      const res = await fetch(`${baseUrl}/api/auth/demo`, { method: 'POST' });
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.ok(body.token);
      assert.equal(body.user.email, env.demoEmail);
      assert.equal(body.profile.state, 'Odisha');
    } finally {
      env.demoLoginEnabled = previousDemoConfig.enabled;
      env.demoEmail = previousDemoConfig.email;
      env.demoPassword = previousDemoConfig.password;
    }
  });

  it('GET /api/health returns database and integration status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.ok(body.database.mode);
    assert.ok(body.integrations.openMeteoWeather);
  });

  it('POST /api/auth/signup and login enforce JWT and bcrypt', async () => {
    const email = `farmer_${Date.now()}@odisha.test`;
    const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Ramesh Pradhan',
        email,
        password: 'password123',
        state: 'Odisha',
        district: 'Cuttack',
        preferredLanguage: 'or',
      }),
    });
    assert.equal(signupRes.status, 201);
    const signupData = await signupRes.json();
    assert.ok(signupData.token);
    assert.equal(signupData.user.email, email);
    authToken = signupData.token;

    // Protected route rejects missing token
    const unauthRes = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(unauthRes.status, 401);

    // Login succeeds
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'password123' }),
    });
    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    assert.ok(loginData.token);
  });

  it('GET /api/schemes filters Odisha small/marginal farmer schemes with official links', async () => {
    const res = await fetch(`${baseUrl}/api/schemes?state=Odisha&category=small_marginal`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.count >= 3);
    assert.ok(data.schemes.some((s) => s.id === 'cm-kisan-kalia-odisha'));
    assert.ok(data.schemes.every((s) => s.officialUrl.startsWith('https://')));
  });

  it('POST /api/assistant/query detects missing crop and asks follow-up (Step 2)', async () => {
    const res = await fetch(`${baseUrl}/api/assistant/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        question: 'My leaves have brown spots, what should I do?',
        cropName: '',
        location: 'Cuttack, Odisha',
        language: 'en',
      }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'requires_user_input');
    assert.ok(data.missingFields.includes('cropName'));
    assert.ok(data.followUpQuestion);
    assert.ok(data.traceSteps.some((s) => s.status === 'Requires user input'));
  });

  it('Supervisor runs only needed agents for scheme-only goal', async () => {
    const res = await fetch(`${baseUrl}/api/assistant/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        question: 'Which government schemes or subsidies are available for farmers in Odisha?',
        location: 'Cuttack, Odisha',
        language: 'en',
      }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'completed');
    assert.ok(data.observations.schemes.schemes.length > 0);
    assert.equal(data.observations.cropHealth, null);
    assert.equal(data.observations.weather, null);
  });

  it('Full Tomato Demo scenario runs LangGraph, builds 9-part Action Plan, and supports explicit approval', async () => {
    const demoImage = ensureDemoTomatoLeafImage();
    assert.ok(fs.existsSync(demoImage));

    const form = new FormData();
    form.append('question', 'My tomato plants are showing unusual spots. What should I do?');
    form.append('cropName', 'Tomato');
    form.append('location', 'Cuttack, Odisha');
    form.append('language', 'or');
    const imgBlob = new Blob([fs.readFileSync(demoImage)], { type: 'image/png' });
    form.append('image', imgBlob, 'demo-tomato-leaf.png');

    const res = await fetch(`${baseUrl}/api/assistant/query`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      body: form,
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'completed');
    assert.ok(data.traceSteps.length >= 5);
    assert.ok(data.actionPlan.id);
    assert.equal(data.actionPlan.userApproved, false);
    assert.ok(data.actionPlan.immediateSteps.length > 0);
    assert.ok(data.actionPlan.whenToContactKvk);
    assert.ok(data.verification.passed);
    actionPlanId = data.actionPlan.id;

    // Explicit User Approval
    const approveRes = await fetch(`${baseUrl}/api/history/action-plans/${actionPlanId}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(approveRes.status, 200);
    const approveData = await approveRes.json();
    assert.equal(approveData.actionPlan.user_approved, true);

    // Farmer History returns persisted query, execution, crop analysis, and approved plan
    const histRes = await fetch(`${baseUrl}/api/history`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(histRes.status, 200);
    const hist = await histRes.json();
    assert.ok(hist.queries.length >= 3);
    assert.ok(hist.executions.length >= 3);
    assert.ok(hist.actionPlans.some((p) => p.id === actionPlanId && p.user_approved === true));
  });

  it('POST /api/assistant/demo/stream streams real-time SSE trace and completion events', async () => {
    const res = await fetch(`${baseUrl}/api/assistant/demo/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ language: 'en' }),
    });
    assert.equal(res.status, 200);
    const text = await res.text();
    assert.ok(text.includes('event: init'));
    assert.ok(text.includes('event: trace'));
    assert.ok(text.includes('event: complete'));
  });
});
