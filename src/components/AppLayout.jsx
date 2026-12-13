import { NavLink, Outlet } from 'react-router-dom';
import Icon from './Icons';

const navItems = [
  { to: '/', label: 'Resumen', icon: 'grid', end: true },
  { to: '/eventos', label: 'Eventos', icon: 'calendar' },
  { to: '/participantes', label: 'Participantes', icon: 'users' },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <NavLink to="/" className="brand" aria-label="Nexo, inicio">
        <span className="brand-mark" aria-hidden="true">N</span>
        <span>nexo<span className="brand-dot">.</span></span>
      </NavLink>
      <div className="sidebar-label">ESPACIO UNIVERSITARIO</div>
      <nav className="side-nav" aria-label="Navegación principal">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <Icon name={item.icon} size={19} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="campus-card">
          <span className="campus-orbit"><Icon name="calendar" size={16} /></span>
          <p>Agenda del campus.</p>
          <small>Fechas, horarios y cupos.</small>
        </div>
        <div className="profile-row">
          <span className="avatar">U</span>
          <span className="profile-copy"><strong>Comunidad</strong><small>Universitaria</small></span>
          <span className="profile-menu" aria-hidden="true">•••</span>
        </div>
      </div>
    </aside>
  );
}

export default function AppLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-area">
        <Outlet />
      </main>
      <nav className="mobile-nav" aria-label="Navegación móvil">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `mobile-nav-item${isActive ? ' active' : ''}`}>
            <Icon name={item.icon} size={20} /><span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
