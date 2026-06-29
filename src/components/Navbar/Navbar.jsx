import React from 'react';
import { BrainCircuit, Menu, MoveUpRight } from 'lucide-react';
import './Navbar.css';

function Navbar() {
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

        <a className="nav-cta" href="#contact">
          Consult Us
          <span>
            <MoveUpRight size={16} />
          </span>
        </a>

        <button className="mobile-menu" aria-label="Open menu">
          <Menu size={22} />
        </button>
      </nav>
    </header>
  );
}

export default Navbar;
