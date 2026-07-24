import { useNavigate } from 'react-router-dom';

function Topbar({ title, subtitle }) {
  const navigate = useNavigate();

  const username =
    localStorage.getItem('username') ||
    localStorage.getItem('email')?.split('@')[0] ||
    'User';

  const handleLogout = () => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    localStorage.removeItem('username');
    localStorage.removeItem('email');

    navigate('/login');
    window.location.reload();
  };

  return (
    <div className="premium-topbar px-4 py-3 d-flex justify-content-between align-items-center shadow-sm">
      <div>
        <h4 className="mb-1 fw-bold" style={{ color: '#2b2d42' }}>
          {title}
        </h4>
        <small className="text-muted">{subtitle}</small>
      </div>

      <div className="d-flex align-items-center gap-3">
        <div className="text-end">
          <div className="fw-semibold" style={{ color: '#7f5539' }}>
            Hello, {username}
          </div>
          <small className="text-muted">Welcome back</small>
        </div>

        <button
          className="btn soft-btn-primary btn-sm px-3 rounded-pill"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Topbar;