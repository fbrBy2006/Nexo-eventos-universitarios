import { useState } from 'react';
import Icon from './Icons';

const emptyEvent = {
  title: '', description: '', category: 'Taller', date: '', time: '10:00',
  location: '', capacity: 30, organizer: 'Comunidad Universitaria', accent: 'blue',
};

export default function EventForm({ initialData, onSubmit, onClose, saving = false }) {
  const [form, setForm] = useState(() => ({ ...emptyEvent, ...initialData }));
  const [error, setError] = useState('');
  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.date || !form.time || !form.location.trim()) {
      setError('Completa todos los campos obligatorios para continuar.');
      return;
    }
    if (Number(form.capacity) < 1) {
      setError('La capacidad debe ser de al menos una persona.');
      return;
    }
    setError('');
    try {
      await onSubmit({ ...form, title: form.title.trim(), capacity: Number(form.capacity) });
    } catch (submissionError) {
      setError(submissionError.message || 'No pudimos guardar el evento.');
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="form-modal" role="dialog" aria-modal="true" aria-labelledby="event-form-title">
        <div className="modal-heading">
          <div><p className="eyebrow">GESTIÓN DE EVENTOS</p><h2 id="event-form-title">{initialData?.id ? 'Editar evento' : 'Nuevo evento'}</h2></div>
          <button type="button" className="icon-button modal-close" onClick={onClose} aria-label="Cerrar formulario"><Icon name="close" /></button>
        </div>
        <form onSubmit={handleSubmit} className="form-grid">
          <label className="field field-full">Nombre del evento<input autoFocus value={form.title} onChange={update('title')} placeholder="Ej. Semana de innovación" required /></label>
          <label className="field field-full">Descripción<textarea value={form.description} onChange={update('description')} rows="3" placeholder="¿Qué vivirán las personas que asistan?" required /></label>
          <label className="field">Tipo de evento<select value={form.category} onChange={update('category')}><option>Taller</option><option>Conferencia</option><option>Seminario</option><option>Otro</option></select></label>
          <label className="field">Organiza<input value={form.organizer} onChange={update('organizer')} placeholder="Facultad u organización" /></label>
          <label className="field">Fecha<input type="date" value={form.date} onChange={update('date')} required /></label>
          <label className="field">Hora<input type="time" value={form.time} onChange={update('time')} required /></label>
          <label className="field field-full">Lugar<input value={form.location} onChange={update('location')} placeholder="Pabellón, aula o modalidad" required /></label>
          <label className="field">Cupos disponibles<input type="number" min="1" value={form.capacity} onChange={update('capacity')} required /></label>
          <label className="field">Color de la tarjeta<select value={form.accent} onChange={update('accent')}><option value="blue">Azul medio</option><option value="sky">Azul claro</option><option value="steel">Azul acero</option><option value="navy">Azul profundo</option></select></label>
          {error && <p className="form-error field-full" role="alert">{error}</p>}
          <div className="modal-footer field-full"><button type="button" className="button-secondary" onClick={onClose}>Cancelar</button><button type="submit" className="button-primary" disabled={saving}>{saving ? 'Guardando…' : <><Icon name="check" size={17} />Guardar evento</>}</button></div>
        </form>
      </section>
    </div>
  );
}
