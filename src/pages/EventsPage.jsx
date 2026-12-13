import { useEffect, useMemo, useState } from 'react';
import { createEvent, deleteEvent, listEvents, listRegistrations, updateEvent } from '../api/events';
import { getApiError } from '../api/client';
import EventCard from '../components/EventCard';
import EventForm from '../components/EventForm';
import Icon from '../components/Icons';
import PageHeader from '../components/PageHeader';
import { EmptyState, ErrorState, Loading } from '../components/Feedback';

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todos');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [nextEvents, nextRegistrations] = await Promise.all([listEvents(), listRegistrations()]);
      setEvents(nextEvents);
      setRegistrations(nextRegistrations);
    } catch (caught) {
      setError(getApiError(caught, 'No pudimos cargar los eventos.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('es');
    return events.filter((event) => (category === 'Todos' || event.category === category) && (!term || `${event.title} ${event.description} ${event.location} ${event.organizer}`.toLocaleLowerCase('es').includes(term)))
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  }, [events, query, category]);

  async function saveEvent(values) {
    setSaving(true);
    try {
      if (editing?.id) await updateEvent(editing.id, values);
      else await createEvent(values);
      setEditing(null);
      setNotice(editing?.id ? 'El evento se actualizó.' : 'El evento se creó.');
      await load();
    } catch (caught) {
      throw new Error(getApiError(caught, 'No pudimos guardar el evento.'));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await deleteEvent(deleting.id);
      setNotice('El evento se eliminó junto con sus inscripciones.');
      setDeleting(null);
      await load();
    } catch (caught) {
      setError(getApiError(caught, 'No pudimos eliminar el evento.'));
      setDeleting(null);
    }
  }

  const countFor = (id) => registrations.filter((item) => item.eventId === id).length;

  return (
    <div className="page-content">
      <PageHeader eyebrow="AGENDA ACADÉMICA" title="Todos los eventos" description="Encuentra tu siguiente idea, conversación o experiencia." action={{ onClick: () => setEditing({}), label: 'Crear evento' }} />
      <button className="button-primary create-event-fallback" onClick={() => setEditing({})}><Icon name="plus" size={18} />Crear evento</button>
      <section className="events-toolbar" aria-label="Buscar y filtrar eventos">
        <label className="search-box"><Icon name="search" size={19} /><span className="visually-hidden">Buscar eventos</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Busca un evento, tema o lugar" /></label>
        <div className="filter-pills" role="group" aria-label="Filtrar por tipo de evento">{['Todos', 'Taller', 'Conferencia', 'Seminario'].map((item) => <button key={item} className={`filter-pill${category === item ? ' selected' : ''}`} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</button>)}</div>
      </section>
      {notice && <div className="notice-banner" role="status"><Icon name="check" size={17} />{notice}<button onClick={() => setNotice('')} aria-label="Cerrar aviso"><Icon name="close" size={15} /></button></div>}
      <div className="results-line"><strong>{loading ? 'Cargando…' : `${filtered.length} ${filtered.length === 1 ? 'evento' : 'eventos'}`}</strong><span>Ordenados por fecha</span></div>
      {loading && <Loading label="Cargando eventos…" />}
      {error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && filtered.length === 0 && <EmptyState title={query ? 'No encontramos coincidencias' : 'No hay eventos en este filtro'} description={query ? 'Prueba con otra palabra o quita el filtro para ver más actividades.' : 'Crea el primer evento para empezar a construir la agenda.'} action={!query && <button className="button-primary" onClick={() => setEditing({})}><Icon name="plus" size={17} />Crear evento</button>} />}
      {!loading && !error && filtered.length > 0 && <div className="event-grid">{filtered.map((event) => <EventCard key={event.id} event={event} registrationCount={countFor(event.id)} onEdit={setEditing} onDelete={setDeleting} />)}</div>}
      {editing && <EventForm initialData={editing.id ? editing : undefined} onSubmit={saveEvent} onClose={() => setEditing(null)} saving={saving} />}
      {deleting && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setDeleting(null)}><section className="confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title"><span className="confirm-icon"><Icon name="trash" size={22} /></span><h2 id="confirm-title">¿Eliminar este evento?</h2><p>Se eliminará <strong>{deleting.title}</strong> y también sus inscripciones asociadas.</p><div className="modal-footer"><button className="button-secondary" onClick={() => setDeleting(null)}>Conservar evento</button><button className="button-danger" onClick={confirmDelete}>Sí, eliminar</button></div></section></div>}
    </div>
  );
}
