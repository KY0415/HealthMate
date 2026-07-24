// frontend/src/pages/Login.js

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { loginUser } from '../services/authService';

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const isProfileComplete = (profileData) => {
    if (!profileData) return false;

    const requiredFields = [
      'age',
      'gender',
      'height',
      'weight',
      'goal',
      'activity_level',
      'diabetes',
      'bp',
    ];

    return requiredFields.every((field) => {
      const value = profileData[field];
      return value !== null && value !== undefined && value !== '';
    });
  };

  const checkUserInformationAndRedirect = async () => {
    try {
      const token = localStorage.getItem('access');

      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.get(
        'http://127.0.0.1:8000/api/users/user-info/',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (isProfileComplete(response.data)) {
        navigate('/dashboard');
      } else {
        navigate('/user-info');
      }
    } catch (err) {
      console.error('User information check failed:', err);

      // If profile info is missing or not created properly,
      // send the user to the User Information Form.
      navigate('/user-info');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await loginUser(formData.username, formData.password);

      if (data?.access) {
        localStorage.setItem('access', data.access);
      }

      if (data?.refresh) {
        localStorage.setItem('refresh', data.refresh);
      }

      localStorage.setItem(
        'username',
        data?.username || data?.user?.username || formData.username
      );

      if (data?.email || data?.user?.email) {
        localStorage.setItem('email', data?.email || data?.user?.email);
      }

      await checkUserInformationAndRedirect();
    } catch (err) {
      setError(err?.response?.data?.error || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-bg">
      <div className="container py-5">
        <div className="row justify-content-center align-items-center">
          <div className="col-lg-5">
            <div className="card border-0 glass-card">
              <div className="card-body p-4 p-md-5">
                <div className="text-center mb-4">
                  <h2 className="fw-bold">Welcome Back</h2>
                  <p className="mb-0">
                    Login to continue your HealthMate journey
                  </p>
                </div>

                {error && (
                  <div className="alert alert-danger py-2">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Username</label>
                    <input
                      type="text"
                      name="username"
                      className="form-control"
                      placeholder="Enter your username"
                      value={formData.username}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Password</label>
                    <input
                      type="password"
                      name="password"
                      className="form-control"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="d-grid">
                    <button
                      type="submit"
                      className="btn btn-success py-2 rounded-3"
                      disabled={loading}
                    >
                      {loading ? 'Checking your profile...' : 'Login'}
                    </button>
                  </div>
                </form>

                <p className="text-center mt-4 mb-0">
                  Don’t have an account?{' '}
                  <Link to="/register" className="text-warning fw-semibold">
                    Register
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;