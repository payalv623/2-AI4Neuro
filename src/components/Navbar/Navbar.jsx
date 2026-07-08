import React, { useEffect, useState } from 'react';
import { BrainCircuit, LogIn, Menu, MoveUpRight, X } from 'lucide-react';
import './Navbar.css';

function Navbar({ onLogin }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  const closeMenu = () => setIsMenuOpen(false);

  const handleLogin = () => {
    closeMenu();
    onLogin();
  };

  return (
    <header className="navbar-wrap">
      <nav className="navbar section-shell" aria-label="Main navigation">
        <a className="brand" href="#home">
          <span className="brand-mark">
            <BrainCircuit size={22} strokeWidth={2.5} />
          </span>
          Ai4Neuro
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#services">Services</a>
          <a href="#about">About</a>
          <a href="#process">Process</a>
          <a href="#contact">Contact</a>
        </div>

        <div className="nav-actions">
          <button className="login-button" type="button" onClick={onLogin}>
            Login
            <LogIn size={16} />
          </button>

          <a className="nav-cta" href="#contact">
            Request Demo
            <span>
              <MoveUpRight size={16} />
            </span>
          </a>
        </div>

        <button
          className="mobile-menu"
          type="button"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <div className={`mobile-drawer-layer ${isMenuOpen ? 'open' : ''}`} aria-hidden={!isMenuOpen}>
        <button className="mobile-drawer-backdrop" type="button" aria-label="Close menu" onClick={closeMenu} />

        <aside className="mobile-drawer" aria-label="Mobile navigation">
          <div className="mobile-drawer-heading">
            <span className="brand-mark">
              <BrainCircuit size={22} strokeWidth={2.5} />
            </span>
            <strong>Ai4Neuro</strong>
            <button type="button" aria-label="Close menu" onClick={closeMenu}>
              <X size={20} />
            </button>
          </div>

          <div className="mobile-drawer-links">
            <a href="#home" onClick={closeMenu}>Home</a>
            <a href="#services" onClick={closeMenu}>Services</a>
            <a href="#about" onClick={closeMenu}>About</a>
            <a href="#process" onClick={closeMenu}>Process</a>
            <a href="#contact" onClick={closeMenu}>Contact</a>
          </div>

          <div className="mobile-drawer-actions">
            <button className="login-button" type="button" onClick={handleLogin}>
              Login
              <LogIn size={16} />
            </button>

            <a className="nav-cta" href="#contact" onClick={closeMenu}>
              Request Demo
              <span>
                <MoveUpRight size={16} />
              </span>
            </a>
          </div>
        </aside>
      </div>
    </header>
  );
}

export default Navbar;
