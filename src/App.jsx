import React from 'react';
import './App.css';
import AboutSection from './components/AboutSection/AboutSection.jsx';
import ContactSection from './components/ContactSection/ContactSection.jsx';
import Footer from './components/Footer/Footer.jsx';
import Hero from './components/Hero/Hero.jsx';
import Navbar from './components/Navbar/Navbar.jsx';
import ProcessSection from './components/ProcessSection/ProcessSection.jsx';
import Prism from './components/Prism/Prism.jsx';
import ServicesSection from './components/ServicesSection/ServicesSection.jsx';
import StatsStrip from './components/StatsStrip/StatsStrip.jsx';

function App() {
  return (
    <main className="app-shell">
      <div className="prism-background" aria-hidden="true">
        {/* <Prism
          animationType="rotate"
          timeScale={0.6}
          height={4.5}
          baseWidth={5.5}
          scale={3.6}
          hueShift={0}
          colorFrequency={1}
          noise={0}
          glow={1}
        /> */}
      </div>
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
