import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import authService from '../services/authService';
import './Navbar.css';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = authService.getUser();
    setUser(userData);
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      setUser(null);
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
      // Still proceed with logout even if API call fails
      setUser(null);
      navigate('/');
    }
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    return user.role === 'employer' ? '/employer-dashboard' : '/candidate-dashboard';
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <img src="/whitlog.png" alt="Harper & Whitman Global Solutions" className="nav-logo-img" />
          <span className="nav-logo-text">Harper & Whitman</span>
        </Link>

        <div className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
          <Link to="/" className={`nav-link ${isActive('/')}`} onClick={() => setIsMenuOpen(false)}>
            Home
          </Link>
          <Link to="/jobs" className={`nav-link ${isActive('/jobs')}`} onClick={() => setIsMenuOpen(false)}>
            Jobs
          </Link>
          <Link to="/about" className={`nav-link ${isActive('/about')}`} onClick={() => setIsMenuOpen(false)}>
            About
          </Link>
          <Link to="/contact" className={`nav-link ${isActive('/contact')}`} onClick={() => setIsMenuOpen(false)}>
            Contact
          </Link>

          <div className="nav-auth">
            {user ? (
              <div className="user-menu">
                <button
                  className="user-button"
                  onClick={() => setShowDropdown(!showDropdown)}
                >
                  <img
                    src={user.profilePicture || '/default-avatar.png'}
                    alt="Profile"
                    className="user-avatar"
                  />
                  <span>{user.firstName}</span>
                  <span className="dropdown-arrow">▼</span>
                </button>

                {showDropdown && (
                  <div className="dropdown-menu">
                    <Link
                      to={getDashboardLink()}
                      className="dropdown-link"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/profile"
                      className="dropdown-link"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Edit Profile
                    </Link>
                    <Link
                      to="/applications"
                      className="dropdown-link"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      My Applications
                    </Link>
                    <button
                      className="dropdown-link logout-btn"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="nav-link login-btn" onClick={() => setIsMenuOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="nav-link register-btn" onClick={() => setIsMenuOpen(false)}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="nav-toggle" onClick={toggleMenu}>
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;