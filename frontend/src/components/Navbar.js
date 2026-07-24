import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const isUserInfoPage = location.pathname === '/user-info';

  const updateNavbarUser = () => {
    const token = localStorage.getItem('access');

    const storedUsername =
      localStorage.getItem('username') ||
      localStorage.getItem('email')?.split('@')[0] ||
      '';

    if (token) {
      setIsLoggedIn(true);
      setUsername(storedUsername || 'User');
    } else {
      setIsLoggedIn(false);
      setUsername('');
    }
  };

  const closeMobileMenu = () => {
    setMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    localStorage.removeItem('username');
    localStorage.removeItem('email');

    setIsLoggedIn(false);
    setUsername('');
    setMenuOpen(false);

    navigate('/login');
    window.location.reload();
  };

  useEffect(() => {
    updateNavbarUser();
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <>
      <nav
        className="navbar shadow-sm"
        style={{
          background: 'rgba(255, 255, 255, 0.88)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
        }}
      >
        <div className="container">
          <Link
            className="navbar-brand fw-bold d-flex align-items-center gap-2"
            to="/"
            onClick={closeMobileMenu}
          >
            <span
              className="d-inline-flex align-items-center justify-content-center text-white fw-bold"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #198754 0%, #0f9d7a 100%)',
              }}
            >
              H
            </span>
            <span style={{ color: '#16352b' }}>HealthMate</span>
          </Link>

          {isUserInfoPage && isLoggedIn ? (
            <div className="ms-auto">
              <span className="fw-semibold" style={{ color: '#7f5539' }}>
                Hello, {username}
              </span>
            </div>
          ) : (
            <>
              <div className="d-none d-lg-flex align-items-center gap-3 ms-auto">
                <Link className="nav-link fw-semibold text-dark" to="/">
                  Home
                </Link>

                {isLoggedIn ? (
                  <>
                    <Link className="nav-link fw-semibold text-dark" to="/dashboard">
                      Dashboard
                    </Link>

                    <span className="fw-semibold text-muted">
                      Hello, {username}
                    </span>

                    <button
                      className="btn btn-danger btn-sm px-3 rounded-pill"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      className="btn btn-outline-success btn-sm px-3 rounded-pill"
                      to="/login"
                    >
                      Login
                    </Link>

                    <Link
                      className="btn btn-success btn-sm px-3 rounded-pill"
                      to="/register"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>

              <button
                className="btn d-lg-none"
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                style={{
                  border: '2px solid #6c757d',
                  borderRadius: '10px',
                  fontSize: '26px',
                  lineHeight: '1',
                  padding: '6px 12px',
                }}
              >
                ☰
              </button>
            </>
          )}
        </div>
      </nav>

      {menuOpen && (
        <>
          <div
            onClick={closeMobileMenu}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.35)',
              zIndex: 1040,
            }}
          ></div>

          <div
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              width: '300px',
              maxWidth: '85%',
              height: '100vh',
              background: '#ffffff',
              zIndex: 1050,
              boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.15)',
              padding: '24px',
              overflowY: 'auto',
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold mb-0" style={{ color: '#16352b' }}>
                HealthMate
              </h5>

              <button
                className="btn btn-light rounded-circle"
                onClick={closeMobileMenu}
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>

            {isLoggedIn ? (
              <>
                <div className="p-3 rounded-4 bg-light border mb-4">
                  <p className="fw-bold mb-1" style={{ color: '#7f5539' }}>
                    Hello, {username}
                  </p>
                  <small className="text-muted">Welcome back</small>
                </div>

                <div className="d-grid gap-2">
                  <Link
                    to="/dashboard"
                    className="btn btn-outline-success rounded-pill"
                    onClick={closeMobileMenu}
                  >
                    Dashboard
                  </Link>

                  <Link
                    to="/profile"
                    className="btn btn-outline-success rounded-pill"
                    onClick={closeMobileMenu}
                  >
                    My Profile
                  </Link>

                  <Link
                    to="/"
                    className="btn btn-outline-success rounded-pill"
                    onClick={closeMobileMenu}
                  >
                    Home
                  </Link>

                  <button
                    className="btn btn-danger rounded-pill mt-3"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="d-grid gap-2">
                <Link
                  to="/"
                  className="btn btn-outline-success rounded-pill"
                  onClick={closeMobileMenu}
                >
                  Home
                </Link>

                <Link
                  to="/login"
                  className="btn btn-outline-success rounded-pill"
                  onClick={closeMobileMenu}
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="btn btn-success rounded-pill"
                  onClick={closeMobileMenu}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}

export default Navbar;