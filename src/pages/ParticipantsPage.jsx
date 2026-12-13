import { useEffect, useMemo, useState } from 'react';
import { getApiError } from '../api/client';
import { listEvents, listParticipants, listRegistrations } from '../api/events';
import Icon from '../components/Icons';
import PageHeader from '../components/PageHeader';
import { EmptyState, ErrorState, Loading } from '../components/Feedback';

export default function ParticipantsPage() {
  const [participants, setParticipants] = useState([]);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [people, eventItems, registrationItems] = await Promise.all([listParticipants(), listEvents(), listRegistrations()]);
      setParticipants(people);
      setEvents(eventItems);
      setRegistrations(registrationItems);
    } catch (caught) {
      setError(getApiError(caught, 'No pudimos cargar las personas inscritas.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);
  const eventById = useMemo(() => Object.fromEntries(events.map((event) => [event.id, event])), [events]);
  const visible = participants.filter((person) => `${person.firstName} ${person.lastName} ${person.email} ${person.faculty}`.toLocaleLowerCase('es').includes(query.trim().toLocaleLowerCase('es')));

  return (
    <div className="page-content">
      <PageHeader eyebrow="COMUNIDAD UNIVERSITARIA" title="Participantes" description="Personas que ya se sumaron a las actividades del campus." />
      <section className="participant-overview"><div className="overview-illustration"><Icon name="users" size={34} /></div><div><p className="eyebrow">UNA COMUNIDAD EN MOVIMIENTO</p><h2>{loading ? '—' : participants.length} personas</h2><p>participando en {loading ? '—' : events.length} eventos de la agenda</p></div><div className="overview-stat"><span>Inscripciones</span><strong>{loading ? '—' : registrations.length}</strong></div></section>
      <section className="section-block participant-block"><div className="section-heading"><div><p className="eyebrow">LISTA GENERAL</p><h2>Personas inscritas</h2></div></div>
        <label className="search-box participant-search"><Icon name="search" size={19} /><span className="visually-hidden">Buscar participantes</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Busca por nombre, correo o facultad" /></label>
        {loading && <Loading label="Cargando participantes…" />}
        {error && <ErrorState message={error} onRetry={load} />}
        {!loading && !error && visible.length === 0 && <EmptyState title={query ? 'No encontramos a esa persona' : 'Aún no hay participantes'} description={query ? 'Prueba con otro nombre, correo o facultad.' : 'Las personas aparecerán aquí cuando se inscriban en un evento.'} />}
        {!loading && !error && visible.length > 0 && <div className="table-wrap"><table className="participants-table"><thead><tr><th>Participante</th><th>Facultad / escuela</th><th>Eventos inscritos</th><th>Correo</th></tr></thead><tbody>{visible.map((person, index) => {
          const personEvents = registrations.filter((item) => item.participantId === person.id).map((item) => eventById[item.eventId]).filter(Boolean);
          return <tr key={person.id}><td><span className="table-person"><span className={`avatar table-avatar avatar-color-${index % 4}`}>{person.firstName?.[0]}{person.lastName?.[0]}</span><strong>{person.firstName} {person.lastName}</strong></span></td><td>{person.faculty || '—'}</td><td>{personEvents.length ? <span className="event-tags">{personEvents.slice(0, 2).map((item) => <span key={item.id}>{item.title}</span>)}{personEvents.length > 2 && <span>+{personEvents.length - 2}</span>}</span> : <span className="muted-copy">Sin inscripciones</span>}</td><td><a className="email-link" href={`mailto:${person.email}`}>{person.email}</a></td></tr>;
        })}</tbody></table></div>}
      </section>
      <footer className="page-footer">Los datos se usan únicamente para organizar las actividades académicas.</footer>
    </div>
  );
}
