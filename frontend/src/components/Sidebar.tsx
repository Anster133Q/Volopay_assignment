import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">
          <div className="logo-icon">📡</div>
          <div>
            <div className="logo-text">RenewalRadar</div>
            <div className="logo-sub">Subscription Control</div>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-label">Main</div>
        <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          <span className="nav-icon">🏠</span>
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/subscriptions" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          <span className="nav-icon">📋</span>
          <span>All Subscriptions</span>
        </NavLink>
        <NavLink to="/upcoming" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          <span className="nav-icon">📅</span>
          <span>Upcoming Renewals</span>
        </NavLink>
        <div className="nav-label" style={{ marginTop: 8 }}>Resources</div>
        <NavLink to="/mcp-setup" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          <span className="nav-icon">🔌</span>
          <span>Claude / MCP Setup</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.72rem' }}>
          No AI inside this app
        </div>
        <div style={{ marginTop: 2 }}>Claude thinks · RenewalRadar saves</div>
      </div>
    </aside>
  );
}
