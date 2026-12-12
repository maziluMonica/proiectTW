
import { NavLink } from 'react-router-dom';

function Sidebar() {
  const links = [
    { path: '/dashboard', icon: '▦', label: 'Dashboard' },
    { path: '/documents', icon: '▤', label: 'Documente' },
    { path: '/members', icon: '♙', label: 'Partajare și membri' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">D</div>
        <span>DocManager</span>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-heading">MENIU PRINCIPAL</p>

        <nav className="sidebar-nav">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                isActive ? 'nav-link active' : 'nav-link'
              }
            >
              <span className="nav-icon">{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div className="organization-card">
          <div className="organization-avatar">O</div>
          <div>
            <strong>Organizația mea</strong>
            <small>Cont organizațional</small>
          </div>
        </div>

        <NavLink to="/login" className="nav-link logout-link">
          <span className="nav-icon">↪</span>
          Deconectare
        </NavLink>
      </div>
    </aside>
  );
}

export default Sidebar;
