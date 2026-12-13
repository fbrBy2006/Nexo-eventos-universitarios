import Icon from './Icons';

export function Loading({ label = 'Cargando información…' }) {
  return <div className="feedback-state" role="status"><span className="spinner" />{label}</div>;
}

export function ErrorState({ message, onRetry }) {
  return <div className="feedback-state error-state" role="alert"><span>{message}</span>{onRetry && <button className="text-link" onClick={onRetry}>Reintentar</button>}</div>;
}

export function EmptyState({ title, description, action }) {
  return <div className="empty-state"><span className="empty-icon"><Icon name="spark" size={24} /></span><h3>{title}</h3><p>{description}</p>{action}</div>;
}
