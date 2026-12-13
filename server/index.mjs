import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const seed = JSON.parse(readFileSync(join(here, 'seed.json'), 'utf8'));
const db = structuredClone(seed);
const PORT = Number(process.env.PORT || 3001);

function send(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  });
  res.end(payload === undefined ? '' : JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) reject(new Error('El cuerpo de la solicitud es demasiado grande.'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { reject(new Error('El cuerpo debe ser JSON válido.')); }
    });
    req.on('error', reject);
  });
}

function slug(prefix) {
  return `${prefix}-${randomUUID().slice(0, 8)}`;
}

const server = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204);
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const parts = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
  const [resource, id] = parts;

  if (resource === 'health' && req.method === 'GET') return send(res, 200, { status: 'ok' });

  try {
    if (resource === 'events') {
      if (req.method === 'GET' && !id) return send(res, 200, db.events);
      if (req.method === 'GET' && id) {
        const event = db.events.find((item) => item.id === id);
        return event ? send(res, 200, event) : send(res, 404, { message: 'No encontramos ese evento.' });
      }
      if (req.method === 'POST' && !id) {
        const body = await readBody(req);
        const event = { ...body, id: slug('evt') };
        db.events.push(event);
        return send(res, 201, event);
      }
      if (['PUT', 'PATCH'].includes(req.method) && id) {
        const index = db.events.findIndex((item) => item.id === id);
        if (index < 0) return send(res, 404, { message: 'No encontramos ese evento.' });
        db.events[index] = { ...db.events[index], ...(await readBody(req)), id };
        return send(res, 200, db.events[index]);
      }
      if (req.method === 'DELETE' && id) {
        const index = db.events.findIndex((item) => item.id === id);
        if (index < 0) return send(res, 404, { message: 'No encontramos ese evento.' });
        db.events.splice(index, 1);
        db.registrations = db.registrations.filter((item) => item.eventId !== id);
        return send(res, 204);
      }
    }

    if (resource === 'participants') {
      if (req.method === 'GET' && !id) return send(res, 200, db.participants);
      if (req.method === 'POST' && !id) {
        const body = await readBody(req);
        const email = String(body.email || '').trim().toLowerCase();
        const existing = db.participants.find((item) => item.email.toLowerCase() === email);
        if (existing) return send(res, 200, existing);
        const participant = { ...body, email, id: slug('par') };
        db.participants.push(participant);
        return send(res, 201, participant);
      }
    }

    if (resource === 'registrations') {
      if (req.method === 'GET' && !id) {
        let records = db.registrations;
        const eventId = url.searchParams.get('eventId');
        const participantId = url.searchParams.get('participantId');
        if (eventId) records = records.filter((item) => item.eventId === eventId);
        if (participantId) records = records.filter((item) => item.participantId === participantId);
        return send(res, 200, records);
      }
      if (req.method === 'POST' && !id) {
        const body = await readBody(req);
        const event = db.events.find((item) => item.id === body.eventId);
        const participant = db.participants.find((item) => item.id === body.participantId);
        if (!event || !participant) return send(res, 404, { message: 'No encontramos el evento o participante indicado.' });
        const existing = db.registrations.find((item) => item.eventId === body.eventId && item.participantId === body.participantId);
        if (existing) return send(res, 409, { message: 'Esta persona ya está inscrita en el evento.' });
        const enrolled = db.registrations.filter((item) => item.eventId === body.eventId).length;
        if (enrolled >= Number(event.capacity)) return send(res, 409, { message: 'El evento ya alcanzó su capacidad.' });
        const registration = { ...body, id: slug('reg'), registeredAt: new Date().toISOString() };
        db.registrations.push(registration);
        return send(res, 201, registration);
      }
      if (req.method === 'DELETE' && id) {
        const index = db.registrations.findIndex((item) => item.id === id);
        if (index < 0) return send(res, 404, { message: 'No encontramos esa inscripción.' });
        db.registrations.splice(index, 1);
        return send(res, 204);
      }
    }
  } catch (error) {
    return send(res, 400, { message: error.message || 'No se pudo procesar la solicitud.' });
  }

  return send(res, 404, { message: 'Ruta no encontrada.' });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`API de demostración disponible en http://localhost:${PORT}/api`);
});
