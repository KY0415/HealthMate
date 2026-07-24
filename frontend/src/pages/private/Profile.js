import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import DashboardLayout from '../../layouts/DashboardLayout';

function Profile() {
  const [userData, setUserData] = useState(null);
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    height: '',
    weight: '',
    goal: '',
    activity_level: '',
    diabetes: '',
    bp: '',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem('access');

    return {
      Authorization: `Bearer ${token}`,
    };
  }, []);

  const fetchUserProfile = useCallback(async () => {
    try {
      setError(null);

      const token = localStorage.getItem('access');

      if (!token) {
        setError('Please login again. Access token not found.');
        return;
      }

      const response = await axios.get(
        'http://127.0.0.1:8000/api/users/user-info/',
        {
          headers: getAuthHeaders(),
        }
      );

      setUserData(response.data);

      setFormData({
        age: response.data.age || '',
        gender: response.data.gender || '',
        height: response.data.height || '',
        weight: response.data.weight || '',
        goal: response.data.goal || '',
        activity_level: response.data.activity_level || '',
        diabetes: response.data.diabetes || '',
        bp: response.data.bp || '',
      });
    } catch (err) {
      console.error('Failed to fetch user information:', err);
      setError('Failed to fetch user information.');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    fetchUserProfile();
  }, [fetchUserProfile]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const validateForm = () => {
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

    for (const field of requiredFields) {
      if (!formData[field]) {
        return 'Please fill in all fields.';
      }
    }

    if (Number(formData.age) <= 0) {
      return 'Age must be greater than 0.';
    }

    if (Number(formData.height) <= 0) {
      return 'Height must be greater than 0.';
    }

    if (Number(formData.weight) <= 0) {
      return 'Weight must be greater than 0.';
    }

    return null;
  };

  const handleSaveProfile = async () => {
    try {
      setError(null);
      setSuccessMessage('');

      const validationError = validateForm();

      if (validationError) {
        setError(validationError);
        return;
      }

      setSaving(true);

      const payload = {
        age: Number(formData.age),
        gender: formData.gender,
        height: Number(formData.height),
        weight: Number(formData.weight),
        goal: formData.goal,
        activity_level: formData.activity_level,
        diabetes: formData.diabetes,
        bp: formData.bp,
      };

      const response = await axios.post(
        'http://127.0.0.1:8000/api/users/user-info/',
        payload,
        {
          headers: getAuthHeaders(),
        }
      );

      setUserData(response.data);

      setFormData({
        age: response.data.age || '',
        gender: response.data.gender || '',
        height: response.data.height || '',
        weight: response.data.weight || '',
        goal: response.data.goal || '',
        activity_level: response.data.activity_level || '',
        diabetes: response.data.diabetes || '',
        bp: response.data.bp || '',
      });

      setIsEditing(false);
      setSuccessMessage('Profile updated successfully.');
    } catch (err) {
      console.error('Failed to update profile:', err);

      const backendError =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        'Failed to update profile. Please try again.';

      setError(backendError);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    if (userData) {
      setFormData({
        age: userData.age || '',
        gender: userData.gender || '',
        height: userData.height || '',
        weight: userData.weight || '',
        goal: userData.goal || '',
        activity_level: userData.activity_level || '',
        diabetes: userData.diabetes || '',
        bp: userData.bp || '',
      });
    }

    setError(null);
    setSuccessMessage('');
    setIsEditing(false);
  };

  const formatGender = (gender) => {
    const genderMap = {
      male: 'Male',
      female: 'Female',
      other: 'Other',
    };

    return genderMap[gender] || 'Not provided';
  };

  const formatGoal = (goal) => {
    const goalMap = {
      lose_weight: 'Weight Loss',
      gain_weight: 'Weight Gain',
      maintain: 'Maintain Weight',
    };

    return goalMap[goal] || 'Not provided';
  };

  const formatActivityLevel = (activityLevel) => {
    const activityMap = {
      sedentary: 'Sedentary',
      light: 'Light',
      moderate: 'Moderate',
      active: 'Active',
    };

    return activityMap[activityLevel] || 'Not provided';
  };

  const formatDiabetes = (diabetes) => {
    if (diabetes === 'yes') return 'Yes';
    if (diabetes === 'no') return 'No';
    return 'Not provided';
  };

  const formatBloodPressure = (bp) => {
    const bpMap = {
      high: 'High',
      normal: 'Normal',
      low: 'Low',
    };

    return bpMap[bp] || 'Not provided';
  };

  const calculateProfileBMI = () => {
    if (!userData?.height || !userData?.weight) return null;

    const heightMeter = Number(userData.height) / 100;
    const bmi = Number(userData.weight) / (heightMeter * heightMeter);

    return Number(bmi.toFixed(1));
  };

  const getBmiStatus = (bmiValue) => {
    if (!bmiValue) return 'Not available';

    if (bmiValue < 18.5) return 'Underweight';
    if (bmiValue < 25) return 'Normal Weight';
    if (bmiValue < 30) return 'Overweight';
    return 'Obese';
  };

  const getBmiBadgeStyle = (status) => {
    if (status === 'Normal Weight') {
      return {
        background: '#e8f5ee',
        color: '#198754',
        border: '1px solid #bfe5cf',
      };
    }

    if (status === 'Underweight') {
      return {
        background: '#fff7e6',
        color: '#b7791f',
        border: '1px solid #f4d49b',
      };
    }

    if (status === 'Overweight') {
      return {
        background: '#fff1e8',
        color: '#b5651d',
        border: '1px solid #efc4a4',
      };
    }

    if (status === 'Obese') {
      return {
        background: '#fdecef',
        color: '#b56576',
        border: '1px solid #efc2cc',
      };
    }

    return {
      background: '#f8f9fa',
      color: '#6c757d',
      border: '1px solid #dee2e6',
    };
  };

  const renderInfoBox = (label, value) => {
    return (
      <div className="p-3 rounded-3 bg-light border h-100">
        <small className="text-muted d-block mb-1">{label}</small>
        <p className="fw-semibold mb-0">{value || 'Not provided'}</p>
      </div>
    );
  };

  const profileBMI = calculateProfileBMI();
  const bmiStatus = getBmiStatus(profileBMI);

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <DashboardLayout
      title="My Profile"
      subtitle="Manage your personal health information"
    >
      <div className="premium-page-banner banner-profile mb-4">
        <div>
          <h2 className="fw-bold mb-2">Your personal wellness profile</h2>
          <p className="mb-0" style={{ maxWidth: '580px' }}>
            Keep your health details updated so HealthMate can personalize your
            diet plans, workout plans, BMI tracking, and progress insights.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {successMessage && (
        <div className="alert alert-success">{successMessage}</div>
      )}

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="premium-card h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start mb-4">
                <div>
                  <h5 className="fw-bold mb-1">Personal Information</h5>
                  <p className="text-muted mb-0">
                    {isEditing
                      ? 'Update your health details and save the changes.'
                      : 'Review the health information currently saved in your profile.'}
                  </p>
                </div>

                {!isEditing && (
                  <button
                    className="btn soft-btn-primary px-4 rounded-pill"
                    onClick={() => {
                      setError(null);
                      setSuccessMessage('');
                      setIsEditing(true);
                    }}
                  >
                    Edit Profile
                  </button>
                )}
              </div>

              {isEditing ? (
                <>
                  <div className="alert alert-light border mb-4">
                    <small>
                      Changes to height, weight, goal, or activity level will be
                      used for future AI diet and workout plan generation.
                    </small>
                  </div>

                  <div className="row g-3">
                    <div className="col-md-4">
                      <label className="form-label">Age</label>
                      <input
                        type="number"
                        name="age"
                        className="form-control soft-input"
                        value={formData.age}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label">Gender</label>
                      <select
                        name="gender"
                        className="form-control soft-input"
                        value={formData.gender}
                        onChange={handleChange}
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label">Activity Level</label>
                      <select
                        name="activity_level"
                        className="form-control soft-input"
                        value={formData.activity_level}
                        onChange={handleChange}
                      >
                        <option value="">Select Activity Level</option>
                        <option value="sedentary">Sedentary</option>
                        <option value="light">Light</option>
                        <option value="moderate">Moderate</option>
                        <option value="active">Active</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Height (cm)</label>
                      <input
                        type="number"
                        name="height"
                        className="form-control soft-input"
                        value={formData.height}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Weight (kg)</label>
                      <input
                        type="number"
                        name="weight"
                        className="form-control soft-input"
                        value={formData.weight}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Diabetes</label>
                      <select
                        name="diabetes"
                        className="form-control soft-input"
                        value={formData.diabetes}
                        onChange={handleChange}
                      >
                        <option value="">Select</option>
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Blood Pressure</label>
                      <select
                        name="bp"
                        className="form-control soft-input"
                        value={formData.bp}
                        onChange={handleChange}
                      >
                        <option value="">Select Blood Pressure</option>
                        <option value="high">High</option>
                        <option value="normal">Normal</option>
                        <option value="low">Low</option>
                      </select>
                    </div>

                    <div className="col-12">
                      <label className="form-label">Goal</label>
                      <select
                        name="goal"
                        className="form-control soft-input"
                        value={formData.goal}
                        onChange={handleChange}
                      >
                        <option value="">Select Goal</option>
                        <option value="lose_weight">Weight Loss</option>
                        <option value="gain_weight">Weight Gain</option>
                        <option value="maintain">Maintain Weight</option>
                      </select>
                    </div>
                  </div>

                  <div className="d-flex flex-wrap gap-2 mt-4">
                    <button
                      className="btn soft-btn-primary px-4 rounded-pill"
                      onClick={handleSaveProfile}
                      disabled={saving}
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>

                    <button
                      className="btn soft-btn-outline px-4 rounded-pill"
                      onClick={handleCancelEdit}
                      disabled={saving}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <div className="row g-3">
                  <div className="col-md-4">
                    {renderInfoBox('Age', userData?.age)}
                  </div>

                  <div className="col-md-4">
                    {renderInfoBox('Gender', formatGender(userData?.gender))}
                  </div>

                  <div className="col-md-4">
                    {renderInfoBox(
                      'Activity Level',
                      formatActivityLevel(userData?.activity_level)
                    )}
                  </div>

                  <div className="col-md-6">
                    {renderInfoBox(
                      'Height',
                      userData?.height ? `${userData.height} cm` : 'Not provided'
                    )}
                  </div>

                  <div className="col-md-6">
                    {renderInfoBox(
                      'Weight',
                      userData?.weight ? `${userData.weight} kg` : 'Not provided'
                    )}
                  </div>

                  <div className="col-md-6">
                    {renderInfoBox('Diabetes', formatDiabetes(userData?.diabetes))}
                  </div>

                  <div className="col-md-6">
                    {renderInfoBox(
                      'Blood Pressure',
                      formatBloodPressure(userData?.bp)
                    )}
                  </div>

                  <div className="col-12">
                    {renderInfoBox('Goal', formatGoal(userData?.goal))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="premium-card mb-4">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <h5 className="fw-bold mb-0">Profile Summary</h5>

                <span className="badge rounded-pill bg-light text-dark border">
                  Health profile
                </span>
              </div>

              <div className="p-3 rounded-3 bg-light border mb-3">
                <small className="text-muted d-block mb-1">Current Goal</small>
                <p className="fw-semibold mb-0">{formatGoal(userData?.goal)}</p>
              </div>

              <div className="p-3 rounded-3 bg-light border mb-3">
                <small className="text-muted d-block mb-1">Profile BMI</small>

                {profileBMI ? (
                  <>
                    <p className="fw-semibold mb-2">{profileBMI}</p>
                    <span
                      className="badge rounded-pill"
                      style={getBmiBadgeStyle(bmiStatus)}
                    >
                      {bmiStatus}
                    </span>
                  </>
                ) : (
                  <p className="fw-semibold mb-0">Not available</p>
                )}
              </div>

              <div className="p-3 rounded-3 bg-light border mb-3">
                <small className="text-muted d-block mb-1">Activity Level</small>
                <p className="fw-semibold mb-0">
                  {formatActivityLevel(userData?.activity_level)}
                </p>
              </div>

              <div className="alert alert-light border mb-0">
                <small>
                  This BMI is calculated from your profile height and weight. To
                  save BMI history, use the BMI Tracker page.
                </small>
              </div>
            </div>
          </div>

          <div className="premium-card">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">Profile Usage</h5>

              <p className="text-muted mb-2">
                Your profile data helps HealthMate personalize AI diet plans.
              </p>

              <p className="text-muted mb-2">
                It also supports safer workout plan generation.
              </p>

              <p className="text-muted mb-0">
                Keep your weight and goal updated for better recommendations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Profile;