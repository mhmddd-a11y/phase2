import React, { useEffect, useState } from 'react';
import axios from 'axios';

function AdminPage({ apiUrl }) {
  const [dashboard, setDashboard] = useState({ userCount: 0, entryCount: 0, entries: [] });
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await axios.get(apiUrl + '/admin/dashboard');
        if (response.data.error) setError(response.data.error);
        else setDashboard(response.data);
      }
      catch (requestError) {
        setError('Could not load the admin dashboard. Check the backend and database.');
      }
    };
    fetchDashboard();
  }, [apiUrl]);

  return <div className="page-view admin-page">
    <div className="page-intro"><div><p className="eyebrow">HealthTrack management</p><h1>Admin dashboard</h1><p className="subheading">A quick view of registered users and recent wellness entries.</p></div></div>
    {error && <div className="form-notice" role="alert">{error}</div>}
    <div className="admin-stats">
      <div className="panel admin-stat"><span>Registered users</span><strong>{dashboard.userCount}</strong></div>
      <div className="panel admin-stat"><span>Log entries</span><strong>{dashboard.entryCount}</strong></div>
    </div>
    <div className="panel log-panel">
      <div className="panel-heading"><div><div className="section-badge section-badge-sage">Recent activity</div><h2>Latest entries</h2></div></div>
      <div className="admin-entry-list">
        {dashboard.entries.length ? dashboard.entries.map((entry) => <div className="admin-entry" key={entry.id}><div><strong>{entry.title}</strong><span>{entry.userName} · {entry.type}</span></div><time>{entry.time}</time></div>) : <p className="muted">No entries to show yet.</p>}
      </div>
    </div>
  </div>;
}

export default AdminPage;
