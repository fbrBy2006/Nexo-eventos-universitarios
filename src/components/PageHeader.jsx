import { Link } from 'react-router-dom';
import Icon from './Icons';

export default function PageHeader({ eyebrow, title, description, action, backTo }) {
  return (
    <header className="page-header">
      {backTo && <Link to={backTo} className="back-link">← Volver</Link>}
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <div className="header-title-row">
          <div>
            <h1>{title}</h1>
            {description && <p className="page-description">{description}</p>}
          </div>
          {action && (action.onClick
            ? <button className="button-primary header-action" onClick={action.onClick}><Icon name="plus" size={18} />{action.label}</button>
            : <Link className="button-primary header-action" to={action.to}><Icon name="plus" size={18} />{action.label}</Link>)}
        </div>
      </div>
    </header>
  );
}
