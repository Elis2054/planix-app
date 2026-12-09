import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
  process.loadEnvFile('.env');
} catch {
  // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

beforeEach(async () => {
  await pool.query('TRUNCATE users, boards, lists, cards, labels, card_labels RESTART IDENTITY CASCADE');
});

afterAll(async () => {
  await pool.end();
});

describe('API /api/cards', () => {
  it('GET /api/health responde ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('crea una tarjeta completa y la consulta en lista y por ID', async () => {
    const created = await request(app).post('/api/cards').send({
      title: 'Diseñar esquema SQL',
      description: 'Crear 6 tablas con relación N:M',
      priority: 'alta',
      position: 1,
    });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      id: 1,
      title: 'Diseñar esquema SQL',
      description: 'Crear 6 tablas con relación N:M',
      priority: 'alta',
      position: 1,
      done: false,
    });

    const detail = await request(app).get('/api/cards/1');
    expect(detail.status).toBe(200);
    expect(detail.body.title).toBe('Diseñar esquema SQL');

    const list = await request(app).get('/api/cards');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });

  it('rechaza un título vacío o prioridad inválida con 400', async () => {
    const emptyTitle = await request(app).post('/api/cards').send({ title: '   ' });
    expect(emptyTitle.status).toBe(400);

    const badPriority = await request(app).post('/api/cards').send({ title: 'Test', priority: 'urgente' });
    expect(badPriority.status).toBe(400);
  });

  it('edita una tarjeta existente', async () => {
    await request(app).post('/api/cards').send({ title: 'Original' });
    const res = await request(app).put('/api/cards/1').send({
      title: 'Editada',
      description: 'Actualizada',
      priority: 'baja',
      position: 2,
      done: true,
    });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      title: 'Editada',
      description: 'Actualizada',
      priority: 'baja',
      position: 2,
      done: true,
    });
  });

  it('elimina una tarjeta y luego responde 404', async () => {
    await request(app).post('/api/cards').send({ title: 'Temporal' });
    expect((await request(app).delete('/api/cards/1')).status).toBe(204);
    expect((await request(app).get('/api/cards/1')).status).toBe(404);
  });

  it('no permite inyección SQL en el título: se guarda como texto', async () => {
    const malicious = "x'); DROP TABLE cards; --";
    const res = await request(app).post('/api/cards').send({ title: malicious });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe(malicious);
    expect((await request(app).get('/api/cards')).body).toHaveLength(1);
  });
});
