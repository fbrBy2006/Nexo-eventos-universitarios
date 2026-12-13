import { Link } from 'react-router-dom';
import Icon from './Icons';
import { formatEventDate, getCategoryTone, getEventDateParts } from '../utils/formatters';

export default function EventCard({ event, registrationCount = 0, onEdit, onDelete, featured = false }) {
  const date = getEventDateParts(event.date);
  const tone = event.accent || getCategoryTone(event.category);
  return (
    <article className={`event-card${featured ? ' event-card-featured' : ''}`}>
      <div className={`event-art art-${tone}`}>
        <span className="category-pill">{event.category}</span>
        <div className="date-tile"><strong>{date.day}</strong><span>{date.month}</span></div>
      </div>
      <div className="event-card-content">
        <div className="event-card-meta"><span>{formatEventDate(event.date, { weekday: 'long' })}</span><span className="meta-dot" />{event.time}</div>
        <h3><Link to={`/eventos/${event.id}`}>{event.title}</Link></h3>
        <p className="event-card-description">{event.description}</p>
        <div className="event-card-location"><Icon name="pin" size={16} /><span>{event.location}</span></div>
        <div className="event-card-footer">
          <span className="attendance"><Icon name="users" size={16} />{registrationCount} / {event.capacity}</span>
          <div className="card-actions">
            <Link to={`/eventos/${event.id}`} className="text-link">Ver evento <Icon name="arrow" size={15} /></Link>
            {onEdit && <button className="icon-button" onClick={() => onEdit(event)} aria-label={`Editar ${event.title}`} title="Editar"><Icon name="edit" size={16} /></button>}
            {onDelete && <button className="icon-button danger-icon" onClick={() => onDelete(event)} aria-label={`Eliminar ${event.title}`} title="Eliminar"><Icon name="trash" size={16} /></button>}
          </div>
        </div>
      </div>
    </article>
  );
}
