import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, LogOut, LogIn, UserPlus, Menu, X, Globe } from 'lucide-react';
import './Navbar.css';

const Navbar = ({ isAuthenticated, setIsAuthenticated }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="navbar-brand-icon">
            <Globe size={16} />
          </span>
          CollabSphere
        </Link>

        <button
          className="navbar-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div className={`navbar-menu ${menuOpen ? 'open' : ''}`}>
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className={location.pathname === '/dashboard' ? 'active' : ''}
                onClick={closeMenu}
              >
                <LayoutDashboard size={15} style={{ marginRight: 4, verticalAlign: 'text-bottom' }} />
                Dashboard
              </Link>
              <Link
                to="/projects"
                className={location.pathname === '/projects' ? 'active' : ''}
                onClick={closeMenu}
              >
                <FolderKanban size={15} style={{ marginRight: 4, verticalAlign: 'text-bottom' }} />
                Projects
              </Link>
              <button className="btn-logout" onClick={handleLogout}>
                <LogOut size={15} />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={location.pathname === '/login' ? 'active' : ''}
                onClick={closeMenu}
              >
                <LogIn size={15} style={{ marginRight: 4, verticalAlign: 'text-bottom' }} />
                Sign In
              </Link>
              <Link
                to="/register"
                className={location.pathname === '/register' ? 'active' : ''}
                onClick={closeMenu}
              >
                <UserPlus size={15} style={{ marginRight: 4, verticalAlign: 'text-bottom' }} />
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
