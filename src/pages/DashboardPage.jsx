import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listEvents, listParticipants, listRegistrations } from '../api/events';
import EventCard from '../components/EventCard';
import Icon from '../components/Icons';
import PageHeader from '../components/PageHeader';
import { EmptyState, ErrorState, Loading } from '../components/Feedback';
import { getApiError } from '../api/client';
import { isUpcoming } from '../utils/formatters';

export default function DashboardPage() {
  const [data, setData] = useState({ events: [], participants: [], registrations: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [events, participants, registrations] = await Promise.all([listEvents(), listParticipants(), listRegistrations()]);
      setData({ events, participants, registrations });
    } catch (caught) {
      setError(getApiError(caught, 'No pudimos cargar el resumen.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);
  const upcoming = data.events.filter((event) => isUpcoming(event)).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const firstName = 'Comunidad';
  const greetingDate = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const featured = upcoming[0];

  return (
    <div className="page-content">
      <PageHeader eyebrow={greetingDate.toUpperCase()} title="Agenda universitaria" description="Talleres, conferencias y seminarios con fecha, lugar y cupos disponibles." />
      <section className="welcome-banner">
        <div className="welcome-copy"><span className="welcome-kicker"><Icon name="calendar" size={15} /> EVENTOS DEL CAMPUS</span><h2>Actividades de la<br />comunidad universitaria.</h2><p>Consulta la agenda y revisa los detalles antes de inscribirte.</p><Link to="/eventos" className="button-light">Ver todos los eventos <Icon name="arrow" size={17} /></Link></div>
      </section>

      <section className="stats-grid" aria-label="Resumen de actividad">
        <article className="stat-card"><span className="stat-icon stat-icon-green"><Icon name="calendar" size={19} /></span><div><span className="stat-label">Eventos próximos</span><strong>{loading ? '—' : upcoming.length.toString().padStart(2, '0')}</strong></div><span className="stat-note">en agenda</span></article>
        <article className="stat-card"><span className="stat-icon stat-icon-peach"><Icon name="users" size={19} /></span><div><span className="stat-label">Participantes</span><strong>{loading ? '—' : data.participants.length.toString().padStart(2, '0')}</strong></div><span className="stat-note">en comunidad</span></article>
        <article className="stat-card"><span className="stat-icon stat-icon-lavender"><Icon name="check" size={19} /></span><div><span className="stat-label">Inscripciones</span><strong>{loading ? '—' : data.registrations.length.toString().padStart(2, '0')}</strong></div><span className="stat-note">confirmadas</span></article>
      </section>

      <section className="section-block">
        <div className="section-heading"><div><p className="eyebrow">EN LOS PRÓXIMOS DÍAS</p><h2>Próximos eventos</h2></div><Link to="/eventos" className="text-link">Ver agenda <Icon name="arrow" size={16} /></Link></div>
        {loading && <Loading label="Cargando la agenda…" />}
        {error && <ErrorState message={error} onRetry={load} />}
        {!loading && !error && !featured && <EmptyState title="Todavía no hay eventos" description="Cuando el equipo publique nuevas actividades, aparecerán aquí." action={<Link className="button-primary" to="/eventos">Abrir agenda</Link>} />}
        {!loading && !error && featured && <div className="event-grid dashboard-events">{upcoming.slice(0, 3).map((event, index) => <EventCard key={event.id} event={event} registrationCount={data.registrations.filter((item) => item.eventId === event.id).length} featured={index === 0} />)}</div>}
      </section>
      <footer className="page-footer">Nexo · Una agenda para encontrarnos <span>Hecho para aprender en comunidad</span></footer>
    </div>
  );
}
