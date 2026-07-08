import React, { useEffect, useState } from 'react';
import './App.css';
import AboutSection from './components/AboutSection/AboutSection.jsx';
import ContactSection from './components/ContactSection/ContactSection.jsx';
import Footer from './components/Footer/Footer.jsx';
import Hero from './components/Hero/Hero.jsx';
import Navbar from './components/Navbar/Navbar.jsx';
import ProcessSection from './components/ProcessSection/ProcessSection.jsx';
import ServicesSection from './components/ServicesSection/ServicesSection.jsx';
import StatsStrip from './components/StatsStrip/StatsStrip.jsx';
import DashboardPage from './pages/DashboardPage/DashboardPage.jsx';
import RoleSelectionPage from './pages/RoleSelectionPage/RoleSelectionPage.jsx';
import { roles } from './data/dashboardData.js';

const routeToRole = roles.reduce((map, role) => {
  map[role.route.toLowerCase()] = role.id;
  return map;
}, {});

const loginRouteToRole = {
  '/superadminlogin': 'super_admin',
  '/adminlogin': 'hospital_admin',
  '/doctorlogin': 'doctor',
  '/radiologistlogin': 'radiologist',
  '/patientlogin': 'patient',
};

function getInitialView() {
  const path = window.location.pathname.toLowerCase();
  if (path === '/login') return { screen: 'login', role: null };
  if (loginRouteToRole[path]) return { screen: 'dashboard', role: loginRouteToRole[path] };
  if (routeToRole[path]) return { screen: 'dashboard', role: routeToRole[path] };
  return { screen: 'public', role: null };
}

function App() {
  const [view, setView] = useState(getInitialView);

  useEffect(() => {
    const handlePopState = () => setView(getInitialView());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const goPublic = () => {
    window.history.pushState({}, '', '/');
    setView({ screen: 'public', role: null });
  };

  const goLogin = () => {
    window.history.pushState({}, '', '/login');
    setView({ screen: 'login', role: null });
  };

  const goDashboard = (roleId) => {
    const selectedRole = roles.find((role) => role.id === roleId);
    window.history.pushState({}, '', selectedRole?.route || '/admin-dashboard');
    setView({ screen: 'dashboard', role: roleId });
  };

  if (view.screen === 'login') {
    return <RoleSelectionPage onBack={goPublic} onSelectRole={goDashboard} />;
  }

  if (view.screen === 'dashboard') {
    return <DashboardPage role={view.role} onLogout={goPublic} />;
  }

  return (
    <main className="app-shell">
      <Navbar onLogin={goLogin} />
      <Hero />
      <StatsStrip />
      <ServicesSection />
      <AboutSection />
      <ProcessSection />
      <ContactSection />
      <Footer />
    </main>
  );
}

export default App;
