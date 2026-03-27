import request from 'supertest';
import { app, server } from '../src/index';
import { store } from '../src/database/store';
import { WorkflowStage } from '../src/types';

afterEach(() => store.clear());
afterAll(() => server.close());

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function createBusiness(overrides: Record<string, unknown> = {}) {
  const payload = {
    fein: '123456789',
    name: 'Test Corp',
    ...overrides,
  };
  return request(app).post('/businesses').send(payload);
}

// ─── POST /businesses ─────────────────────────────────────────────────────────

describe('POST /businesses', () => {
  it('creates a business with required fields', async () => {
    const res = await createBusiness();

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.fein).toBe('123456789');
    expect(res.body.data.name).toBe('Test Corp');
    expect(res.body.data.stage).toBe(WorkflowStage.New);
    expect(res.body.data.id).toBeDefined();
    expect(res.body.data.createdAt).toBeDefined();
    expect(res.body.nextSteps).toBeDefined();
  });

  it('creates a business with optional industry and contact', async () => {
    const res = await createBusiness({
      industry: 'restaurants',
      contact: { name: 'Alice', phone: '555-123-4567' },
    });

    expect(res.status).toBe(201);
    expect(res.body.data.industry).toBe('restaurants');
    expect(res.body.data.contact.name).toBe('Alice');
  });

  it('rejects missing fein', async () => {
    const res = await request(app).post('/businesses').send({ name: 'Test Corp' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/FEIN/i);
  });

  it('rejects invalid fein (not 9 digits)', async () => {
    const res = await createBusiness({ fein: '12345' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/9 digits/i);
  });

  it('rejects missing name', async () => {
    const res = await request(app).post('/businesses').send({ fein: '123456789' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/name/i);
  });

  it('rejects duplicate FEIN', async () => {
    await createBusiness();
    const res = await createBusiness();
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already exists/i);
  });

  it('rejects invalid industry', async () => {
    const res = await createBusiness({ industry: 'farming' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/industry/i);
  });

  it('rejects contact with short phone', async () => {
    const res = await createBusiness({
      contact: { name: 'Bob', phone: '123' },
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/phone/i);
  });

  it('rejects contact with invalid phone characters', async () => {
    const res = await createBusiness({
      contact: { name: 'Bob', phone: 'abc-not-phone' },
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/phone/i);
  });

  it('accepts phone with valid special characters', async () => {
    const res = await createBusiness({
      contact: { name: 'Bob', phone: '+1 (555) 123-4567' },
    });
    expect(res.status).toBe(201);
  });
});

// ─── GET /businesses/:id ──────────────────────────────────────────────────────

describe('GET /businesses/:id', () => {
  it('returns the business with nextSteps', async () => {
    const created = await createBusiness();
    const id = created.body.data.id;

    const res = await request(app).get(`/businesses/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(id);
    expect(res.body.nextSteps).toBeDefined();
  });

  it('returns 404 for unknown id', async () => {
    const res = await request(app).get('/businesses/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

// ─── GET /businesses ──────────────────────────────────────────────────────────

describe('GET /businesses', () => {
  it('returns an empty list initially', async () => {
    const res = await request(app).get('/businesses');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(0);
  });

  it('returns all businesses', async () => {
    await createBusiness({ fein: '111111111' });
    await createBusiness({ fein: '222222222' });

    const res = await request(app).get('/businesses');
    expect(res.body.data).toHaveLength(2);
    expect(res.body.meta.total).toBe(2);
  });

  it('filters by stage', async () => {
    await createBusiness({ fein: '111111111' });
    await createBusiness({ fein: '222222222' });

    const res = await request(app).get(`/businesses?stage=${WorkflowStage.New}`);
    expect(res.body.data).toHaveLength(2);
  });

  it('paginates results', async () => {
    await createBusiness({ fein: '111111111' });
    await createBusiness({ fein: '222222222' });
    await createBusiness({ fein: '333333333' });

    const res = await request(app).get('/businesses?page=1&limit=2');
    expect(res.body.data).toHaveLength(2);
    expect(res.body.meta.total).toBe(3);
  });
});

// ─── PATCH /businesses/:id/progress ──────────────────────────────────────────

describe('PATCH /businesses/:id/progress', () => {
  it('advances New → Market Approved for approved industry', async () => {
    const created = await createBusiness({ industry: 'restaurants' });
    const id = created.body.data.id;

    const res = await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.MarketApproved });

    expect(res.status).toBe(200);
    expect(res.body.data.stage).toBe(WorkflowStage.MarketApproved);
    expect(res.body.nextSteps).toBeDefined();
  });

  it('auto-declines New → Market Approved for wholesale (resolves to Market Declined)', async () => {
    const created = await createBusiness({ industry: 'wholesale' });
    const id = created.body.data.id;

    const res = await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.MarketApproved });

    expect(res.status).toBe(200);
    expect(res.body.data.stage).toBe(WorkflowStage.MarketDeclined);
  });

  it('auto-declines services industry to Market Declined', async () => {
    const created = await createBusiness({ industry: 'services' });
    const id = created.body.data.id;

    const res = await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.MarketApproved });

    expect(res.status).toBe(200);
    expect(res.body.data.stage).toBe(WorkflowStage.MarketDeclined);
  });

  it('advances Market Approved → Sales Approved when contact is set', async () => {
    const created = await createBusiness({
      industry: 'restaurants',
      contact: { name: 'Alice', phone: '555-123-4567' },
    });
    const id = created.body.data.id;

    await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.MarketApproved });

    const res = await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.SalesApproved });

    expect(res.status).toBe(200);
    expect(res.body.data.stage).toBe(WorkflowStage.SalesApproved);
  });

  it('blocks Market Approved → Sales Approved when contact is missing', async () => {
    const created = await createBusiness({ industry: 'restaurants' });
    const id = created.body.data.id;

    await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.MarketApproved });

    const res = await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.SalesApproved });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/contact/i);
  });

  it('advances Sales Approved → Won', async () => {
    const created = await createBusiness({
      industry: 'restaurants',
      contact: { name: 'Alice', phone: '555-123-4567' },
    });
    const id = created.body.data.id;

    await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.MarketApproved });
    await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.SalesApproved });
    const res = await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.Won });

    expect(res.status).toBe(200);
    expect(res.body.data.stage).toBe(WorkflowStage.Won);
    expect(res.body.nextSteps.possibleNextStages).toHaveLength(0);
  });

  it('advances Sales Approved → Lost', async () => {
    const created = await createBusiness({
      industry: 'stores',
      contact: { name: 'Bob', phone: '555-987-6543' },
    });
    const id = created.body.data.id;

    await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.MarketApproved });
    await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.SalesApproved });
    const res = await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.Lost });

    expect(res.status).toBe(200);
    expect(res.body.data.stage).toBe(WorkflowStage.Lost);
  });

  it('rejects invalid transition', async () => {
    const created = await createBusiness();
    const id = created.body.data.id;

    const res = await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.Won });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/not allowed/i);
  });

  it('rejects transition from terminal stage', async () => {
    const created = await createBusiness({ industry: 'wholesale' });
    const id = created.body.data.id;

    await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.MarketApproved });

    const res = await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.SalesApproved });

    expect(res.status).toBe(400);
  });

  it('rejects missing targetStage', async () => {
    const created = await createBusiness();
    const id = created.body.data.id;

    const res = await request(app).patch(`/businesses/${id}/progress`).send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/targetStage/i);
  });

  it('rejects invalid targetStage value', async () => {
    const created = await createBusiness();
    const id = created.body.data.id;

    const res = await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: 'Floating' });
    expect(res.status).toBe(400);
  });
});

// ─── PATCH /businesses/:id/update ────────────────────────────────────────────

describe('PATCH /businesses/:id/update', () => {
  it('sets industry when not previously set', async () => {
    const created = await createBusiness();
    const id = created.body.data.id;

    const res = await request(app)
      .patch(`/businesses/${id}/update`)
      .send({ industry: 'stores' });

    expect(res.status).toBe(200);
    expect(res.body.data.industry).toBe('stores');
  });

  it('sets contact when not previously set', async () => {
    const created = await createBusiness();
    const id = created.body.data.id;

    const res = await request(app)
      .patch(`/businesses/${id}/update`)
      .send({ contact: { name: 'Alice', phone: '555-123-4567' } });

    expect(res.status).toBe(200);
    expect(res.body.data.contact.name).toBe('Alice');
  });

  it('rejects updating already-set industry', async () => {
    const created = await createBusiness({ industry: 'restaurants' });
    const id = created.body.data.id;

    const res = await request(app)
      .patch(`/businesses/${id}/update`)
      .send({ industry: 'stores' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/immutable/i);
  });

  it('rejects updating already-set contact', async () => {
    const created = await createBusiness({
      contact: { name: 'Alice', phone: '555-123-4567' },
    });
    const id = created.body.data.id;

    const res = await request(app)
      .patch(`/businesses/${id}/update`)
      .send({ contact: { name: 'Bob', phone: '555-999-0000' } });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/immutable/i);
  });

  it('rejects empty update payload', async () => {
    const created = await createBusiness();
    const id = created.body.data.id;

    const res = await request(app).patch(`/businesses/${id}/update`).send({});
    expect(res.status).toBe(400);
  });

  it('rejects invalid contact in update', async () => {
    const created = await createBusiness();
    const id = created.body.data.id;

    const res = await request(app)
      .patch(`/businesses/${id}/update`)
      .send({ contact: { name: 'Bob', phone: '123' } });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/phone/i);
  });

  it('returns 404 for unknown business', async () => {
    const res = await request(app)
      .patch('/businesses/nonexistent/update')
      .send({ industry: 'stores' });
    expect(res.status).toBe(404);
  });
});

// ─── Full happy-path walkthrough ──────────────────────────────────────────────

describe('Full happy-path: New → Won', () => {
  it('completes the full workflow for an approved industry', async () => {
    // 1. Create
    const create = await createBusiness({ fein: '987654321', name: 'Happy Cafe' });
    expect(create.status).toBe(201);
    const id = create.body.data.id;
    expect(create.body.data.stage).toBe(WorkflowStage.New);

    // 2. Set industry
    const setIndustry = await request(app)
      .patch(`/businesses/${id}/update`)
      .send({ industry: 'restaurants' });
    expect(setIndustry.status).toBe(200);

    // 3. Set contact
    const setContact = await request(app)
      .patch(`/businesses/${id}/update`)
      .send({ contact: { name: 'Maria', phone: '+1 (555) 111-2222' } });
    expect(setContact.status).toBe(200);

    // 4. Progress → Market Approved
    const toMarket = await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.MarketApproved });
    expect(toMarket.status).toBe(200);
    expect(toMarket.body.data.stage).toBe(WorkflowStage.MarketApproved);

    // 5. Progress → Sales Approved
    const toSales = await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.SalesApproved });
    expect(toSales.status).toBe(200);
    expect(toSales.body.data.stage).toBe(WorkflowStage.SalesApproved);

    // 6. Progress → Won
    const toWon = await request(app)
      .patch(`/businesses/${id}/progress`)
      .send({ targetStage: WorkflowStage.Won });
    expect(toWon.status).toBe(200);
    expect(toWon.body.data.stage).toBe(WorkflowStage.Won);
    expect(toWon.body.nextSteps.possibleNextStages).toHaveLength(0);
  });
});
