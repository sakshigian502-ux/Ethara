import React from 'react';
import { NavLink } from 'react-router-dom';

const links = [
  { to: '/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/products',  icon: '📦', label: 'Products'  },
  { to: '/customers', icon: '👥', label: 'Customers' },
  { to: '/orders',    icon: '🛒', label: 'Orders'    },
];

export default function Navbar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h1>📋 Inventory IMS</h1>
        <p>Management System</p>
      </div>
      <nav className="sidebar-nav">
        {links.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

