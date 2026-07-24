import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import React, { useEffect, useState } from 'react';
import axios from 'axios';

function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [bmiData, setBmiData] = useState(null);
  const [progressData, setProgressData] = useState(null);
  const [dietPlanExists, setDietPlanExists] = useState(false);
  const [workoutPlanExists, setWorkoutPlanExists] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('access');

    return {
      Authorization: `Bearer ${token}`,
    };
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('access');

        if (!token) {
          setError('Please login again. Access token not found.');
          return;
        }

        const [
          profileResponse,
          bmiResponse,
          progressResponse,
          dietPlanResponse,
          workoutPlanResponse,
        ] = await Promise.all([
          axios.get('http://127.0.0.1:8000/api/users/user-info/', {
            headers: getAuthHeaders(),
          }),
          axios.get('http://127.0.0.1:8000/api/health/bmi/', {
            headers: getAuthHeaders(),
          }),
          axios.get('http://127.0.0.1:8000/api/health/progress/', {
            headers: getAuthHeaders(),
          }),
          axios.get('http://127.0.0.1:8000/api/plans/diet-plan/', {
            headers: getAuthHeaders(),
          }),
          axios.get('http://127.0.0.1:8000/api/plans/workout-plan/', {
            headers: getAuthHeaders(),
          }),
        ]);

        setProfile(profileResponse.data);
        setBmiData(bmiResponse.data);
        setProgressData(progressResponse.data);
        setDietPlanExists(dietPlanResponse.data.exists);
        setWorkoutPlanExists(workoutPlanResponse.data.exists);
      } catch (err) {
        console.error('Error loading dashboard data:', err);
        setError('Failed to load dashboard data. Please login again.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatGoal = (goal) => {
    if (!goal) return 'Personalized Goal';

    const goalMap = {
      lose_weight: 'Weight Loss',
      gain_weight: 'Weight Gain',
      maintain: 'Maintain Weight',
      maintain_weight: 'Maintain Weight',
    };

    return goalMap[goal] || goal.replace(/_/g, ' ');
  };

  const formatActivityLevel = (activityLevel) => {
    if (!activityLevel) return 'Not provided';

    return activityLevel
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const formatHealthValue = (value) => {
    if (!value) return 'Not provided';

    return String(value)
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };


  const getCurrentBMI = () => {
    if (bmiData?.latest?.bmi_value) {
      return {
        hasSavedRecord: true,
        value: bmiData.latest.bmi_value,
        status: bmiData.latest.bmi_status,
        source: 'Saved BMI record',
      };
    }

    return {
      hasSavedRecord: false,
      value: null,
      status: 'Not yet calculated',
      source: 'Calculate your current BMI to start tracking.',
    };
  };

  const getCurrentWeight = () => {
    return progressData?.summary?.current_weight || profile?.weight || '--';
  };

  const getGoalStatus = () => {
    return progressData?.summary?.goal_status || 'Not Started';
  };

  const getPlanStatus = () => {
    if (dietPlanExists && workoutPlanExists) return 'Ready';
    if (dietPlanExists || workoutPlanExists) return 'Partial';
    return 'Pending';
  };

  const getRecentActivities = () => {
    const activities = [];

    activities.push('Profile completed successfully');

    if (bmiData?.latest) {
      activities.push(
        `BMI calculated: ${bmiData.latest.bmi_value} (${bmiData.latest.bmi_status})`
      );
    } else {
      activities.push('BMI record is not saved yet');
    }

    if (progressData?.history?.length > 0) {
      activities.push('Progress record updated');
    } else {
      activities.push('No progress record added yet');
    }

    if (dietPlanExists) {
      activities.push('Personalized diet plan saved');
    } else {
      activities.push('Diet plan has not been generated yet');
    }

    if (workoutPlanExists) {
      activities.push('Personalized workout plan saved');
    } else {
      activities.push('Workout plan has not been generated yet');
    }

    return activities;
  };

  const getRecommendedFocus = () => {
    const focusItems = [];

    if (!dietPlanExists) {
      focusItems.push('Generate your personalized diet plan');
    }

    if (!workoutPlanExists) {
      focusItems.push('Generate your personalized workout plan');
    }

    if (!bmiData?.latest) {
      focusItems.push('Calculate and save your BMI');
    }

    if (!progressData?.history || progressData.history.length === 0) {
      focusItems.push('Add your first progress record');
    }

    if (progressData?.summary?.goal_status === 'Needs Attention') {
      focusItems.push('Review your diet, workout, and progress routine');
    }

    if (focusItems.length === 0) {
      focusItems.push('Continue following your saved diet plan');
      focusItems.push('Stay consistent with your workout routine');
      focusItems.push('Update BMI and progress records regularly');
    }

    return focusItems;
  };

  const currentBMI = getCurrentBMI();
  const currentWeight = getCurrentWeight();
  const goalStatus = getGoalStatus();
  const planStatus = getPlanStatus();

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <DashboardLayout
      title="Dashboard Overview"
      subtitle="Track your wellness journey with HealthMate"
    >
      <div className="premium-page-banner banner-dashboard mb-4">
        <div>
          <h2 className="fw-bold mb-2">Welcome to your HealthMate dashboard</h2>
          <p className="mb-0" style={{ maxWidth: '580px' }}>
            Monitor your health summary, saved plans, BMI status, and progress
            updates from one place.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-4">
        <div className="col-md-6 col-xl-3">
          <div className="premium-stat-card h-100">
            <div className="card-body p-4">
              <p className="text-muted mb-2">Current Weight</p>
              <h3 className="fw-bold metric-charcoal mb-1">
                {currentWeight} kg
              </h3>
              <small className="text-muted">Latest profile/progress value</small>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-xl-3">
          <div className="premium-stat-card h-100">
            <div className="card-body p-4">
              <p className="text-muted mb-2">Current BMI</p>

              {currentBMI.hasSavedRecord ? (
                <>
                  <h3 className="fw-bold metric-gold mb-1">{currentBMI.value}</h3>
                  <small className="text-muted d-block">{currentBMI.status}</small>
                  <small className="text-muted">{currentBMI.source}</small>
                </>
              ) : (
                <>
                  <h5 className="fw-bold metric-gold mb-2">
                    Calculate BMI
                  </h5>
                  <small className="text-muted d-block mb-3">
                    {currentBMI.source}
                  </small>
                  <Link to="/bmi" className="btn soft-btn-outline btn-sm rounded-pill">
                    Go to BMI Tracker
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="col-md-6 col-xl-3">
          <div className="premium-stat-card h-100">
            <div className="card-body p-4">
              <p className="text-muted mb-2">Plan Status</p>
              <h3 className="fw-bold metric-rose mb-1">{planStatus}</h3>
              <small className="text-muted d-block">
                Diet: {dietPlanExists ? 'Saved' : 'Not generated'}
              </small>
              <small className="text-muted">
                Workout: {workoutPlanExists ? 'Saved' : 'Not generated'}
              </small>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-xl-3">
          <div className="premium-stat-card h-100">
            <div className="card-body p-4">
              <p className="text-muted mb-2">Goal Status</p>
              <h3 className="fw-bold metric-brown mb-1">{goalStatus}</h3>
              <small className="text-muted">
                Goal: {formatGoal(profile?.goal)}
              </small>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 page-section-gap">
        <div className="col-lg-8">
          <div className="premium-card h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">Recent Activity</h5>
                <span className="badge rounded-pill bg-light text-dark border">
                  Live summary
                </span>
              </div>

              <div className="list-group list-group-flush">
                {getRecentActivities().map((activity, index) => (
                  <div
                    className="list-group-item px-0 d-flex align-items-start gap-2"
                    key={index}
                  >
                    <span
                      className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: '22px',
                        height: '22px',
                        background: '#f4e8df',
                        color: '#7f5539',
                        fontSize: '13px',
                      }}
                    >
                      ✓
                    </span>
                    <span>{activity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="premium-card h-100">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">Quick Actions</h5>

              <div className="d-grid gap-2">
                <Link to="/diet-plans" className="btn soft-btn-primary rounded-pill">
                  {dietPlanExists ? 'View Diet Plan' : 'Generate Diet Plan'}
                </Link>

                <Link to="/workout-plans" className="btn soft-btn-outline rounded-pill">
                  {workoutPlanExists ? 'View Workout Plan' : 'Generate Workout Plan'}
                </Link>

                <Link to="/bmi" className="btn soft-btn-outline rounded-pill">
                  {bmiData?.latest ? 'View BMI Tracker' : 'Calculate BMI'}
                </Link>

                <Link to="/progress" className="btn soft-btn-outline rounded-pill">
                  Add Progress Record
                </Link>
              </div>

              <div className="alert alert-light border mt-4 mb-0">
                <small>
                  Use these actions to keep your health data updated and
                  personalized.
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 page-section-gap">
        <div className="col-lg-6">
          <div className="premium-card h-100">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">Health Summary</h5>

              <div className="row g-3">
                <div className="col-sm-6">
                  <div className="p-3 rounded-3 bg-light">
                    <small className="text-muted">Height</small>
                    <p className="fw-semibold mb-0">
                      {profile?.height || '--'} cm
                    </p>
                  </div>
                </div>

                <div className="col-sm-6">
                  <div className="p-3 rounded-3 bg-light">
                    <small className="text-muted">Weight</small>
                    <p className="fw-semibold mb-0">
                      {profile?.weight || '--'} kg
                    </p>
                  </div>
                </div>

                <div className="col-sm-6">
                  <div className="p-3 rounded-3 bg-light">
                    <small className="text-muted">Activity Level</small>
                    <p className="fw-semibold mb-0">
                      {formatActivityLevel(profile?.activity_level)}
                    </p>
                  </div>
                </div>

                <div className="col-sm-6">
                  <div className="p-3 rounded-3 bg-light">
                    <small className="text-muted">Goal</small>
                    <p className="fw-semibold mb-0">
                      {formatGoal(profile?.goal)}
                    </p>
                  </div>
                </div>

                <div className="col-sm-6">
                  <div className="p-3 rounded-3 bg-light">
                    <small className="text-muted">Diabetes</small>
                    <p className="fw-semibold mb-0">
                      {formatHealthValue(profile?.diabetes)}
                    </p>
                  </div>
                </div>

                <div className="col-sm-6">
                  <div className="p-3 rounded-3 bg-light">
                    <small className="text-muted">Blood Pressure</small>
                    <p className="fw-semibold mb-0">
                      {formatHealthValue(profile?.bp)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="premium-card h-100">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">Recommended Focus</h5>

              <div className="d-flex flex-column gap-2">
                {getRecommendedFocus().map((item, index) => (
                  <div
                    className="p-3 rounded-3 bg-light d-flex align-items-start gap-2"
                    key={index}
                  >
                    <span
                      className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: '24px',
                        height: '24px',
                        background: '#fff',
                        color: '#b56576',
                        fontSize: '13px',
                        border: '1px solid #ead7cf',
                      }}
                    >
                      {index + 1}
                    </span>
                    <span className="text-muted">{item}</span>
                  </div>
                ))}
              </div>

              <div className="alert alert-light border mt-3 mb-0">
                {progressData?.summary?.progress_message ||
                  'Start tracking your health journey step by step.'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Dashboard;