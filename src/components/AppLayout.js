import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from './Navbar';

function AppLayout({ children, goTo, user, onLogout }) {
  return <div className="app-shell">
    <div className="sidebar">
      <Link className="brand" to="/" aria-label="HealthTrack home">
        <div className="brand-mark" aria-hidden="true">✚</div>
        <div className="brand-copy">
          <div className="brand-name">health<div className="brand-light">track</div></div>
          <div className="brand-tagline">Everyday wellness</div>
        </div>
      </Link>
      <Navbar isAdmin={user.role === 'admin'} />
      <div className="account-actions"><span>{user.name} · {user.role}</span><button type="button" onClick={onLogout}>Log out</button></div>
    </div>
    <main className="main-area">
      <div className="page-content">{children}</div>
      <footer className="footer"><div>HealthTrack · Everyday wellbeing</div><div><button onClick={() => goTo('about')}>About</button><button onClick={() => goTo('contact')}>Contact</button></div></footer>
    </main>
  </div>;
}

export default AppLayout;
