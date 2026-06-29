import React from 'react';
import './App.css';
import AboutSection from './components/AboutSection/AboutSection.jsx';
import ContactSection from './components/ContactSection/ContactSection.jsx';
import Footer from './components/Footer/Footer.jsx';
import Hero from './components/Hero/Hero.jsx';
import Navbar from './components/Navbar/Navbar.jsx';
import ProcessSection from './components/ProcessSection/ProcessSection.jsx';
import ServicesSection from './components/ServicesSection/ServicesSection.jsx';
import StatsStrip from './components/StatsStrip/StatsStrip.jsx';

function App() {
  return (
    <main className="app-shell">
      <div className="page-tilt page-tilt-one" />
      <div className="page-tilt page-tilt-two" />
      <Navbar />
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
