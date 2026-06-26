import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={{
      background: '#1a1a2e',
      color: 'white',
      padding: '15px 0',
      marginBottom: '30px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap'
      }}>
        <Link to="/" style={{ color: 'white', fontSize: '24px', fontWeight: 'bold' }}>
          My Blog
        </Link>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
          <Link to="/" style={{ color: 'white' }}>Home</Link>
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" style={{ color: 'white' }}>Dashboard</Link>
              <Link to="/create-post" style={{ color: 'white' }}>New Post</Link>
              <span style={{ color: '#aaa' }}>|</span>
              <span style={{ color: '#4CAF50' }}>{user?.name}</span>
              <button
                onClick={handleLogout}
                style={{
                  background: '#e94560',
                  color: 'white',
                  border: 'none',
                  padding: '5px 15px',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ color: 'white' }}>Login</Link>
              <Link to="/register" style={{ color: 'white' }}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;