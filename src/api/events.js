import api from './client';

export async function listEvents() {
  return (await api.get('/events')).data;
}

export async function getEvent(id) {
  return (await api.get(`/events/${id}`)).data;
}

export async function createEvent(event) {
  return (await api.post('/events', event)).data;
}

export async function updateEvent(id, event) {
  return (await api.put(`/events/${id}`, event)).data;
}

export async function deleteEvent(id) {
  return api.delete(`/events/${id}`);
}

export async function listParticipants() {
  return (await api.get('/participants')).data;
}

export async function createParticipant(participant) {
  return (await api.post('/participants', participant)).data;
}

export async function listRegistrations(filters = {}) {
  return (await api.get('/registrations', { params: filters })).data;
}

export async function createRegistration(registration) {
  return (await api.post('/registrations', registration)).data;
}
