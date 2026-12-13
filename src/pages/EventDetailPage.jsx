import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { createParticipant, createRegistration, getEvent, listParticipants, listRegistrations } from '../api/events';
import { getApiError } from '../api/client';
import Icon from '../components/Icons';
import PageHeader from '../components/PageHeader';
import { ErrorState, Loading } from '../components/Feedback';
import { formatLongDate, getCategoryTone } from '../utils/formatters';

const blank = { firstName: '', lastName: '', email: '', faculty: '' };

export default function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [form, setForm] = useState(blank);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [nextEvent, nextRegistrations, allParticipants] = await Promise.all([getEvent(id), listRegistrations({ eventId: id }), listParticipants()]);
      setEvent(nextEvent);
      setRegistrations(nextRegistrations);
      setParticipants(allParticipants.filter((person) => nextRegistrations.some((registration) => registration.participantId === person.id)));
    } catch (caught) {
      setError(getApiError(caught, 'No pudimos cargar este evento.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [id]);
  const remaining = event ? Math.max(0, Number(event.capacity) - registrations.length) : 0;

  async function enroll(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const participant = await createParticipant({ ...form, firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email.trim().toLowerCase() });
      await createRegistration({ eventId: event.id, participantId: participant.id });
      setForm(blank);
      setNotice('¡Listo! Tu inscripción quedó registrada.');
      await load();
    } catch (caught) {
      setError(getApiError(caught, 'No pudimos completar tu inscripción.'));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="page-content"><Loading label="Cargando evento…" /></div>;
  if (error && !event) return <div className="page-content"><PageHeader backTo="/eventos" title="Evento no disponible" /><ErrorState message={error} onRetry={load} /></div>;
  if (!event) return null;

  return (
    <div className="page-content">
      <PageHeader backTo="/eventos" eyebrow="DETALLE DEL EVENTO" title={event.title} description={event.description} />
      <div className="detail-layout">
        <div className="detail-main">
          <section className={`detail-cover art-${event.accent || getCategoryTone(event.category)}`}><span className="category-pill">{event.category}</span><div className="cover-caption"><span>IDEAS QUE SE ENCUENTRAN</span><strong>{event.organizer || 'Comunidad universitaria'}</strong></div></section>
          <section className="detail-info-grid"><article className="detail-info"><span className="info-icon"><Icon name="calendar" /></span><div><small>FECHA Y HORA</small><strong>{formatLongDate(event.date)}</strong><span>{event.time}</span></div></article><article className="detail-info"><span className="info-icon"><Icon name="pin" /></span><div><small>LUGAR</small><strong>{event.location}</strong><span>Presencial · Campus universitario</span></div></article></section>
          <section className="attendees-section"><div className="section-heading"><div><p className="eyebrow">COMUNIDAD</p><h2>Personas inscritas</h2></div><span className="attendee-count">{registrations.length} / {event.capacity}</span></div>
            {participants.length === 0 ? <p className="muted-copy">Aún no hay inscripciones. Puedes ser la primera persona.</p> : <div className="attendee-list">{participants.map((person) => <div className="attendee-row" key={person.id}><span className="avatar attendee-avatar">{person.firstName?.[0]}{person.lastName?.[0]}</span><span><strong>{person.firstName} {person.lastName}</strong><small>{person.faculty || 'Comunidad universitaria'}</small></span><span className="attendee-check"><Icon name="check" size={16} /></span></div>)}</div>}
          </section>
        </div>
        <aside className="registration-card"><div className="registration-card-top"><span className="registration-spark"><Icon name="calendar" size={19} /></span><span className="seats-label">{remaining > 0 ? 'INSCRIPCIÓN ABIERTA' : 'AFORO COMPLETO'}</span></div><h2>Guarda tu lugar.</h2><p>Comparte tus datos para registrar tu participación.</p><div className="capacity-track"><span style={{ width: `${Math.min(100, (registrations.length / Math.max(1, event.capacity)) * 100)}%` }} /></div><small className="capacity-copy">{remaining > 0 ? `Quedan ${remaining} de ${event.capacity} cupos` : 'Este evento ya completó sus cupos'}</small>
          {notice && <div className="notice-inline" role="status"><Icon name="check" size={16} />{notice}</div>}
          {error && event && <div className="form-error" role="alert">{error}</div>}
          <form onSubmit={enroll} className="registration-form">
            <label className="field">Nombre<input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required /></label>
            <label className="field">Apellido<input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required /></label>
            <label className="field">Correo universitario<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="nombre@universidad.edu" required /></label>
            <label className="field">Facultad o escuela<input value={form.faculty} onChange={(e) => setForm({ ...form, faculty: e.target.value })} placeholder="Ej. Ingeniería" required /></label>
            <button type="submit" className="button-primary enroll-button" disabled={submitting || remaining === 0}>{submitting ? 'Registrando…' : <>Inscribirme <Icon name="arrow" size={17} /></>}</button>
          </form>
          <p className="privacy-note">Al inscribirte, tus datos aparecerán en la lista de participantes de este evento.</p>
        </aside>
      </div>
      <footer className="page-footer">¿Tienes preguntas? <Link to="/participantes">Consulta participantes</Link></footer>
    </div>
  );
}
