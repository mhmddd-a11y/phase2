import React from 'react';
import { NavLink } from 'react-router-dom';

function Navbar({ isAdmin }) {
  return (
    <nav className="side-nav" aria-label="Main navigation">
      <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/" end>Today</NavLink>
      <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/log">Log</NavLink>
      <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/features">Features</NavLink>
      <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/about">About</NavLink>
      <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/contact">Contact</NavLink>
      {isAdmin && <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/admin">Admin</NavLink>}
    </nav>
  );
}

export default Navbar;
