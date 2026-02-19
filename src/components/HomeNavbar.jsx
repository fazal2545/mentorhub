import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/home-navbar.css';

export default function HomeNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <nav className="home-navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🎓</span>
          <span className="logo-text">Mentor Hub</span>
        </Link>

        {/* Mobile Menu Button */}
        <button 
          className="mobile-menu-btn" 
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Navigation Links */}
        <div className={`nav-links ${mobileMenuOpen ? 'active' : ''}`}>
          <Link to="/" className="nav-link" onClick={closeMenu}>
            Home
          </Link>
          <a href="#features" className="nav-link" onClick={closeMenu}>
            Features
          </a>
          <a href="#how-it-works" className="nav-link" onClick={closeMenu}>
            How It Works
          </a>
          <Link to="/mentorship" className="nav-link" onClick={closeMenu}>
            Find Mentors
          </Link>
          <Link to="/internships" className="nav-link" onClick={closeMenu}>
            Internships
          </Link>
        </div>

        {/* Auth Buttons */}
        <div className="navbar-auth">
          <Link to="/login" className="btn btn-login" onClick={closeMenu}>
            Login
          </Link>
          <Link to="/register" className="btn btn-signup" onClick={closeMenu}>
            Sign Up
          </Link>
        </div>
      </div>
    </nav>
  );
}
