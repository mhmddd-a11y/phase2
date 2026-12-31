import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import './App.css';
import AppLayout from './components/AppLayout';
import OverviewPage from './pages/OverviewPage';
import DailyLogPage from './pages/DailyLogPage';
import FeaturesPage from './pages/FeaturesPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AuthPage from './pages/AuthPage';
import AdminPage from './pages/AdminPage';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
axios.defaults.withCredentials = true;

function AppContent() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [data, setData] = useState({ entries: [] });
  const [notice, setNotice] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const water = data.entries.reduce((total, entry) => total + Number(entry.waterMl || 0), 0);

  const fetchEntries = async () => {
    if (!user) return;
    try {
      const response = await axios.get(API_URL + '/entries');
      if (response.data.error) {
        setNotice(response.data.error);
        return;
      }
      setData({ entries: response.data.entries });
    }
    catch (error) {
      setNotice('Could not connect to the HealthTrack server. Start the backend and XAMPP first.');
    }
  };

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await axios.get(API_URL + '/session');
        if (!response.data.error) setUser(response.data.user);
      }
      catch (error) {
        setUser(null);
      }
      setAuthLoading(false);
    };
    fetchSession();
  }, []);

  useEffect(() => {
    if (!user) return;
    const loadEntries = async () => {
      try {
        const response = await axios.get(API_URL + '/entries');
        if (response.data.error) setNotice(response.data.error);
        else setData({ entries: response.data.entries });
      }
      catch (error) {
        setNotice('Could not connect to the HealthTrack server. Start the backend and XAMPP first.');
      }
    };
    loadEntries();
  }, [user]);

  const goTo = (nextPage) => {
    const paths = { home: '/', log: '/log', features: '/features', about: '/about', contact: '/contact', admin: '/admin' };
    navigate(paths[nextPage] || '/');
    setNotice('');
  };

  const saveEntry = async (form) => {
    const title = form.title.trim();
    if (!title) return false;
    const waterMl = form.type === 'water' ? 250 : 0;
    try {
      const response = await axios.post(API_URL + '/entries', {
        type: form.type,
        title,
        detail: form.detail.trim(),
        waterMl
      });
      if (response.data.error) {
        setNotice(response.data.error);
        return false;
      }
      await fetchEntries();
      setNotice(waterMl ? '250 ml added to your water total.' : "Your entry has been added to today's log.");
      return true;
    }
    catch (error) {
      setNotice('Could not save this entry. Check the backend and database.');
      return false;
    }
  };

  const addWater = async () => {
    await saveEntry({ type: 'water', title: 'Water break', detail: 'A glass of water' });
  };

  const deleteEntry = async (entryId) => {
    try {
      const response = await axios.delete(API_URL + '/entries/' + entryId);
      if (response.data.error) {
        setNotice(response.data.error);
        return;
      }
      await fetchEntries();
    }
    catch (error) {
      setNotice('Could not delete this entry.');
    }
  };

  const updateEntry = async (entryId, changes) => {
    try {
      const response = await axios.put(API_URL + '/entries', {
        entryId,
        title: changes.title,
        detail: changes.detail
      });
      if (response.data.error) {
        setNotice(response.data.error);
        return;
      }
      await fetchEntries();
    }
    catch (error) {
      setNotice('Could not update this entry.');
    }
  };

  const signIn = (nextUser) => {
    setUser(nextUser);
    navigate('/');
  };

  const logout = () => {
    axios.post(API_URL + '/logout').catch(() => {});
    setUser(null);
    setData({ entries: [] });
    navigate('/');
  };

  if (authLoading) return <div className="auth-screen"><div className="auth-card">Loading HealthTrack…</div></div>;
  if (!user) return <AuthPage apiUrl={API_URL} onSignIn={signIn} />;

  const currentPage = location.pathname === '/' ? 'home' : location.pathname.slice(1);
  return <AppLayout goTo={goTo} user={user} onLogout={logout}>
    {notice && currentPage !== 'log' && <div className="form-notice" role="status">{notice}</div>}
    <Routes>
      <Route path="/" element={<OverviewPage data={{ ...data, water }} goTo={goTo} addWater={addWater} />} />
      <Route path="/log" element={<DailyLogPage data={{ ...data, water }} onAddEntry={saveEntry} addWater={addWater} onDeleteEntry={deleteEntry} onUpdateEntry={updateEntry} notice={notice} />} />
      <Route path="/features" element={<FeaturesPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/admin" element={user.role === 'admin' ? <AdminPage apiUrl={API_URL} /> : <Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </AppLayout>;
}

function App() {
  return <BrowserRouter basename={process.env.PUBLIC_URL || undefined}><AppContent /></BrowserRouter>;
}

export default App;
