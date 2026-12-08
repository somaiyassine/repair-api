/**
 * Scénario de validation de l'énoncé (DS2), exécuté contre la vraie base MySQL.
 * Lancer : npm run test:e2e
 *
 * Les données créées sont préfixées "scenario-" / "SCENARIO" et supprimées
 * avant et après le test : les autres données de la base ne sont pas touchées.
 */
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';
import { Role } from '../src/common/enums/role.enum.js';
import { UsersService } from '../src/users/users.service.js';

const TECH = {
  email: 'scenario-tech@test.com',
  username: 'scenario-tech',
  password: '123456',
};
const ADMIN = {
  email: 'scenario-admin@test.com',
  username: 'scenario-admin',
  password: '123456',
};
const PART_NAME = 'SCENARIO Écran OLED';
const SERIAL = 'SCENARIO-IPHONE-001';

describe('Scénario de validation (énoncé DS2)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;

  async function cleanup() {
    await dataSource.query(
      `DELETE i FROM interventions i JOIN users u ON i.technicianId = u.id WHERE u.email LIKE 'scenario-%'`,
    );
    await dataSource.query(
      `DELETE FROM devices WHERE serialNumber LIKE 'SCENARIO-%'`,
    );
    await dataSource.query(`DELETE FROM spare_parts WHERE name = ?`, [
      PART_NAME,
    ]);
    await dataSource.query(`DELETE FROM users WHERE email LIKE 'scenario-%'`);
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = setupApp(moduleRef.createNestApplication());
    await app.init();

    dataSource = app.get(DataSource);
    await cleanup();
    // Un ADMIN dédié au test (équivalent du seed).
    await app.get(UsersService).create({ ...ADMIN, role: Role.ADMIN });
  });

  afterAll(async () => {
    await cleanup();
    await app.close();
  });

  it('déroule la user story complète', async () => {
    const http = () => request(app.getHttpServer());

    // 1. Je crée un compte "Technicien".
    const registered = await http()
      .post('/auth/register')
      .send(TECH)
      .expect(201);
    expect(registered.body.role).toBe(Role.TECH);
    expect(registered.body.password).toBeUndefined();
    const techId: number = registered.body.id;

    // 2. Je m'authentifie et j'obtiens un Token.
    const techLogin = await http()
      .post('/auth/login')
      .send({ email: TECH.email, password: TECH.password })
      .expect(200);
    const techToken: string = techLogin.body.access_token;
    const payload = JSON.parse(
      Buffer.from(techToken.split('.')[1], 'base64url').toString(),
    );
    expect(payload).toMatchObject({ sub: techId, role: Role.TECH });

    // 3. Créer "Écran OLED" en technicien -> 403 Forbidden.
    await http()
      .post('/parts')
      .auth(techToken, { type: 'bearer' })
      .send({ name: PART_NAME, stock: 10, price: 120 })
      .expect(403);

    // 4. Je m'authentifie en "Admin".
    const adminLogin = await http()
      .post('/auth/login')
      .send({ email: ADMIN.email, password: ADMIN.password })
      .expect(200);
    const adminToken: string = adminLogin.body.access_token;

    // 5. Je crée la pièce "Écran OLED" (Stock: 10).
    const part = await http()
      .post('/parts')
      .auth(adminToken, { type: 'bearer' })
      .send({ name: PART_NAME, stock: 10, price: 120 })
      .expect(201);
    const partId: number = part.body.id;

    // 6. Le Technicien enregistre un iPhone cassé.
    const device = await http()
      .post('/devices')
      .auth(techToken, { type: 'bearer' })
      .send({ serialNumber: SERIAL, brand: 'Apple', model: 'iPhone 13' })
      .expect(201);
    expect(device.body.status).toBe('PENDING');
    const deviceId: number = device.body.id;

    // 7. Le Technicien crée une intervention avec 1 "Écran OLED".
    const intervention = await http()
      .post('/interventions')
      .auth(techToken, { type: 'bearer' })
      .send({
        deviceId,
        description: 'Remplacement écran',
        parts: [{ partId, quantity: 1 }],
      })
      .expect(201);

    // Résultat attendu : l'intervention est signée par le Technicien (son id).
    expect(intervention.body.technician.id).toBe(techId);

    // Résultat attendu : l'iPhone est passé en REPAIRING.
    const iphone = await http()
      .get(`/devices/${deviceId}`)
      .auth(techToken, { type: 'bearer' })
      .expect(200);
    expect(iphone.body.status).toBe('REPAIRING');

    // Résultat attendu : l'administrateur consulte le stock, il en reste 9.
    const stock = await http()
      .get(`/parts/${partId}`)
      .auth(adminToken, { type: 'bearer' })
      .expect(200);
    expect(stock.body.stock).toBe(9);
  });

  it('refuse une intervention si le stock est insuffisant (400 + rollback)', async () => {
    const http = () => request(app.getHttpServer());
    const login = (u: { email: string; password: string }) =>
      http()
        .post('/auth/login')
        .send({ email: u.email, password: u.password })
        .then((r) => r.body.access_token as string);
    const techToken = await login(TECH);
    const adminToken = await login(ADMIN);

    const parts = await http()
      .get('/parts')
      .auth(adminToken, { type: 'bearer' })
      .expect(200);
    const part = parts.body.find((p: { name: string }) => p.name === PART_NAME);
    const devices = await http()
      .get('/devices')
      .auth(techToken, { type: 'bearer' })
      .expect(200);
    const device = devices.body.find(
      (d: { serialNumber: string }) => d.serialNumber === SERIAL,
    );

    await http()
      .post('/interventions')
      .auth(techToken, { type: 'bearer' })
      .send({
        deviceId: device.id,
        description: 'Trop de pièces',
        parts: [{ partId: part.id, quantity: 100 }],
      })
      .expect(400);

    const after = await http()
      .get(`/parts/${part.id}`)
      .auth(adminToken, { type: 'bearer' })
      .expect(200);
    expect(after.body.stock).toBe(9);

    // Un Manager ne peut pas créer d'intervention.
    await http()
      .post('/interventions')
      .auth(adminToken, { type: 'bearer' })
      .send({ deviceId: device.id, description: 'x', parts: [] })
      .expect(403);
  });
});
