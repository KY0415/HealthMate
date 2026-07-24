import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';

function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');

  useEffect(() => {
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
  }, []);

  return (
    <div>
      <section className="home-hero-section py-5">
        <div className="container py-4">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="badge rounded-pill home-hero-badge px-3 py-2 mb-3">
                Smart Health Management
              </span>

              <h1
                className="display-3 fw-bold text-dark mb-3"
                style={{ lineHeight: '1.08' }}
              >
                Your Personal Health, Fitness & Nutrition Companion
              </h1>

              <p className="lead text-muted mb-4" style={{ maxWidth: '560px' }}>
                HealthMate helps you manage your BMI, diet plans, workout plans,
                and progress tracking through a clean and user-friendly web
                experience.
              </p>

              {isLoggedIn && (
                <div className="alert alert-light border mb-4">
                  <strong>Welcome back, {username}.</strong>{' '}
                  Continue managing your health journey from your dashboard.
                </div>
              )}

              <div className="d-flex gap-3 flex-wrap mb-4">
                {isLoggedIn ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="btn btn-success btn-lg px-4 rounded-pill"
                    >
                      Go to Dashboard
                    </Link>

                    <Link
                      to="/profile"
                      className="btn btn-outline-success btn-lg px-4 rounded-pill"
                    >
                      View Profile
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="btn btn-success btn-lg px-4 rounded-pill"
                    >
                      Get Started
                    </Link>

                    <Link
                      to="/login"
                      className="btn btn-outline-success btn-lg px-4 rounded-pill"
                    >
                      Login
                    </Link>
                  </>
                )}
              </div>

              <div className="row g-3">
                <div className="col-6 col-sm-4">
                  <div className="home-mini-card text-center h-100">
                    <h5 className="fw-bold text-success mb-1">BMI</h5>
                    <small className="text-muted">Health tracking</small>
                  </div>
                </div>

                <div className="col-6 col-sm-4">
                  <div className="home-mini-card text-center h-100">
                    <h5 className="fw-bold text-success mb-1">Diet</h5>
                    <small className="text-muted">Meal planning</small>
                  </div>
                </div>

                <div className="col-6 col-sm-4">
                  <div className="home-mini-card text-center h-100">
                    <h5 className="fw-bold text-success mb-1">Progress</h5>
                    <small className="text-muted">Goal monitoring</small>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="home-collage-grid">
                <div className="collage-card collage-tall">
                  <img
                    src="https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&w=900&q=80"
                    alt="Healthy meal"
                    className="collage-img"
                  />
                </div>

                <div className="collage-card">
                  <img
                    src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=900&q=80"
                    alt="Workout"
                    className="collage-img"
                  />
                </div>

                <div className="collage-card">
                  <img
                    src="https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=900&q=80"
                    alt="Health"
                    className="collage-img"
                  />
                </div>

                <div className="collage-card collage-wide">
                  <img
                    src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=80"
                    alt="Nutrition"
                    className="collage-img"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5 home-feature-section">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Core Features</h2>
            <p className="text-muted">
              Everything you need to manage your health journey in one place.
            </p>
          </div>

          <div className="row g-4">
            <div className="col-md-6 col-xl-3">
              <div className="card h-100 border-0 shadow-sm feature-card rounded-4">
                <div className="card-body p-4 text-center">
                  <div className="mb-3 fs-2">📏</div>
                  <h5 className="fw-bold mb-3">BMI Tracking</h5>
                  <p className="text-muted mb-0">
                    Calculate and monitor your BMI with a clear health summary.
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-6 col-xl-3">
              <div className="card h-100 border-0 shadow-sm feature-card rounded-4">
                <div className="card-body p-4 text-center">
                  <div className="mb-3 fs-2">🥗</div>
                  <h5 className="fw-bold mb-3">Diet Plans</h5>
                  <p className="text-muted mb-0">
                    Explore meal plans designed around your fitness goals.
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-6 col-xl-3">
              <div className="card h-100 border-0 shadow-sm feature-card rounded-4">
                <div className="card-body p-4 text-center">
                  <div className="mb-3 fs-2">🏋️</div>
                  <h5 className="fw-bold mb-3">Workout Plans</h5>
                  <p className="text-muted mb-0">
                    Follow structured workout routines for a healthier lifestyle.
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-6 col-xl-3">
              <div className="card h-100 border-0 shadow-sm feature-card rounded-4">
                <div className="card-body p-4 text-center">
                  <div className="mb-3 fs-2">📈</div>
                  <h5 className="fw-bold mb-3">Progress Monitoring</h5>
                  <p className="text-muted mb-0">
                    Track your improvement over time with organized records.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5 home-stats-section">
        <div className="container">
          <div className="row g-4 text-center">
            <div className="col-md-4">
              <div className="card border-0 shadow-sm feature-card h-100 rounded-4">
                <div className="card-body p-4">
                  <h3 className="fw-bold text-success">10+</h3>
                  <p className="text-muted mb-0">Health Tracking Features</p>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm feature-card h-100 rounded-4">
                <div className="card-body p-4">
                  <h3 className="fw-bold text-success">Personalized</h3>
                  <p className="text-muted mb-0">Diet & Workout Guidance</p>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm feature-card h-100 rounded-4">
                <div className="card-body p-4">
                  <h3 className="fw-bold text-success">Simple</h3>
                  <p className="text-muted mb-0">
                    Progress Monitoring Dashboard
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5 home-cta-section">
        <div className="container">
          <div className="card border-0 shadow rounded-4 overflow-hidden home-cta-card">
            <div className="card-body p-5 text-center">
              <h2 className="fw-bold mb-3">
                {isLoggedIn
                  ? 'Continue your HealthMate journey'
                  : 'Start your healthy journey today'}
              </h2>

              <p
                className="text-muted mb-4 mx-auto"
                style={{ maxWidth: '700px' }}
              >
                {isLoggedIn
                  ? 'Your dashboard is ready with your health profile, BMI tracking, diet plans, workout plans, and progress records.'
                  : 'Build better habits with BMI tracking, diet planning, workout guidance, and progress monitoring — all in one smart web platform.'}
              </p>

              <div className="d-flex justify-content-center gap-3 flex-wrap">
                {isLoggedIn ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="btn btn-success px-4 rounded-pill"
                    >
                      Open Dashboard
                    </Link>

                    <Link
                      to="/progress"
                      className="btn btn-outline-success px-4 rounded-pill"
                    >
                      View Progress
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="btn btn-success px-4 rounded-pill"
                    >
                      Create Account
                    </Link>

                    <Link
                      to="/login"
                      className="btn btn-outline-success px-4 rounded-pill"
                    >
                      Login Now
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;