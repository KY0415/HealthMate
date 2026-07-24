import { NavLink } from 'react-router-dom';

function Sidebar() {
  const linkClass = ({ isActive }) =>
    `nav-link text-white rounded-4 px-3 py-2 sidebar-link-premium ${
      isActive ? 'bg-white bg-opacity-25 fw-semibold' : ''
    }`;

  return (
    <div
      className="text-white p-4 premium-sidebar"
      style={{ minHeight: '100vh', width: '270px' }}
    >
      <div className="mb-4">
        <h3 className="fw-bold mb-1">HealthMate</h3>
        <p className="small text-white-50 mb-0">
          Your personal health companion
        </p>
      </div>

      <ul className="nav flex-column gap-2">
        <li className="nav-item">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
        </li>

        <li className="nav-item">
          <NavLink to="/dashboard" className={linkClass}>
            Dashboard
          </NavLink>
        </li>

        <li className="nav-item">
          <NavLink to="/profile" className={linkClass}>
            My Profile
          </NavLink>
        </li>

        <li className="nav-item">
          <NavLink to="/bmi" className={linkClass}>
            BMI Tracker
          </NavLink>
        </li>

        <li className="nav-item">
          <NavLink to="/diet-plans" className={linkClass}>
            Diet Plans
          </NavLink>
        </li>

        <li className="nav-item">
          <NavLink to="/workout-plans" className={linkClass}>
            Workout Plans
          </NavLink>
        </li>

        <li className="nav-item">
          <NavLink to="/progress" className={linkClass}>
            Progress
          </NavLink>
        </li>

        <li className="nav-item">
          <NavLink to="/chat" className={linkClass}>
            QuickMate
          </NavLink>
        </li>
      </ul>
    </div>
  );
}

export default Sidebar;