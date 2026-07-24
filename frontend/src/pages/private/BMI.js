import DashboardLayout from '../../layouts/DashboardLayout';
import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

function BMI() {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');

  const [latestBMI, setLatestBMI] = useState(null);
  const [bmiHistory, setBmiHistory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem('access');

    return {
      Authorization: `Bearer ${token}`,
    };
  }, []);

  const fetchBMIPageData = useCallback(async () => {
    try {
      const token = localStorage.getItem('access');

      if (!token) {
        setError('Please login again. Access token not found.');
        return;
      }

      const profileResponse = await axios.get(
        'http://127.0.0.1:8000/api/users/user-info/',
        {
          headers: getAuthHeaders(),
        }
      );

      setHeight(profileResponse.data.height || '');
      setWeight(profileResponse.data.weight || '');

      const bmiResponse = await axios.get(
        'http://127.0.0.1:8000/api/health/bmi/',
        {
          headers: getAuthHeaders(),
        }
      );

      setLatestBMI(bmiResponse.data.latest);
      setBmiHistory(bmiResponse.data.history || []);
    } catch (err) {
      console.error('Error loading BMI data:', err);
      setError('Failed to load BMI data. Please login again.');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    fetchBMIPageData();
  }, [fetchBMIPageData]);

  const calculateBMI = async () => {
    try {
      setError(null);
      setSuccessMessage('');

      if (!height || !weight) {
        setError('Height and weight are required.');
        return;
      }

      if (Number(height) <= 0 || Number(weight) <= 0) {
        setError('Height and weight must be greater than 0.');
        return;
      }

      setCalculating(true);

      const response = await axios.post(
        'http://127.0.0.1:8000/api/health/bmi/',
        {
          height: Number(height),
          weight: Number(weight),
        },
        {
          headers: getAuthHeaders(),
        }
      );

      const newRecord = response.data.record;

      setLatestBMI(newRecord);
      setBmiHistory((previousHistory) => [newRecord, ...previousHistory]);
      setSuccessMessage('BMI calculated and saved successfully.');
    } catch (err) {
      console.error('Error calculating BMI:', err);

      const backendError =
        err.response?.data?.error || 'Failed to calculate BMI. Please try again.';

      setError(backendError);
    } finally {
      setCalculating(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';

    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getBmiMessage = (status) => {
    if (!status) {
      return 'Calculate your BMI to create your first saved BMI record.';
    }

    if (status === 'Underweight') {
      return 'Your BMI is below the normal range. Focus on healthy nutrition and gradual improvement.';
    }

    if (status === 'Normal Weight') {
      return 'Your BMI is within the healthy range. Keep maintaining balanced habits.';
    }

    if (status === 'Overweight') {
      return 'Your BMI is above the normal range. Healthy weight control may help.';
    }

    if (status === 'Obese') {
      return 'Your BMI is high. Consider gradual lifestyle changes and professional guidance.';
    }

    return 'Track your BMI regularly to monitor changes.';
  };

  const getProgressWidth = (bmiValue) => {
    if (!bmiValue) return '0%';

    const percentage = Math.min((Number(bmiValue) / 40) * 100, 100);

    return `${percentage}%`;
  };

  const getStatusBadgeStyle = (status) => {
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

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <DashboardLayout
      title="BMI Tracker"
      subtitle="Calculate and monitor your body mass index"
    >
      <div className="premium-page-banner banner-bmi mb-4">
        <div>
          <h2 className="fw-bold mb-2">Understand your body metrics</h2>
          <p className="mb-0" style={{ maxWidth: '560px' }}>
            Use your height and weight to calculate BMI and keep track of
            changes over time.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {successMessage && (
        <div className="alert alert-success">{successMessage}</div>
      )}

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="premium-card h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start mb-4">
                <div>
                  <h5 className="fw-bold mb-1">BMI Calculator</h5>
                  <p className="text-muted mb-0">
                    Your profile height and weight are pre-filled for quick
                    calculation.
                  </p>
                </div>

                <span className="badge rounded-pill bg-light text-dark border">
                  Health metric
                </span>
              </div>

              <div className="alert alert-light border mb-4">
                <small>
                  Changing height or weight here will save a BMI record only. To
                  permanently update your profile, use the My Profile page.
                </small>
              </div>

              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Height (cm)</label>
                  <input
                    type="number"
                    className="form-control soft-input"
                    placeholder="Enter height"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Weight (kg)</label>
                  <input
                    type="number"
                    className="form-control soft-input"
                    placeholder="Enter weight"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                  />
                </div>
              </div>

              <div className="mt-4">
                <button
                  className="btn soft-btn-primary px-4 rounded-pill"
                  onClick={calculateBMI}
                  disabled={calculating}
                >
                  {calculating ? 'Calculating...' : 'Calculate and Save BMI'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="premium-card h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start mb-4">
                <h5 className="fw-bold mb-0">BMI Result</h5>

                <span
                  className="badge rounded-pill"
                  style={getStatusBadgeStyle(latestBMI?.bmi_status)}
                >
                  {latestBMI?.bmi_status || 'Not calculated'}
                </span>
              </div>

              {latestBMI ? (
                <>
                  <h2 className="fw-bold metric-charcoal mb-2">
                    {latestBMI.bmi_value}
                  </h2>

                  <p className="mb-3 text-muted">
                    Category: {latestBMI.bmi_status}
                  </p>

                  <p className="mb-0 text-muted">
                    {getBmiMessage(latestBMI.bmi_status)}
                  </p>

                  <div className="progress mt-4" style={{ height: '10px' }}>
                    <div
                      className="progress-bar"
                      style={{
                        width: getProgressWidth(latestBMI.bmi_value),
                        background:
                          'linear-gradient(135deg, #7f5539 0%, #b56576 100%)',
                      }}
                    ></div>
                  </div>

                  <div className="d-flex justify-content-between mt-2">
                    <small className="text-muted">Low</small>
                    <small className="text-muted">High</small>
                  </div>
                </>
              ) : (
                <div className="p-4 rounded-4 bg-light border">
                  <h5 className="fw-bold mb-2">Not yet calculated</h5>
                  <p className="text-muted mb-0">
                    Enter your height and weight, then calculate BMI to create
                    your first saved BMI record.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="premium-card mt-4">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">BMI History</h5>
            <span className="badge rounded-pill bg-light text-dark border">
              {bmiHistory.length} record{bmiHistory.length === 1 ? '' : 's'}
            </span>
          </div>

          {bmiHistory.length === 0 ? (
            <div className="p-4 rounded-4 bg-light border">
              <h6 className="fw-bold mb-2">No BMI history found</h6>
              <p className="text-muted mb-0">
                Calculate your BMI to create your first history record.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle premium-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Height</th>
                    <th>Weight</th>
                    <th>BMI</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {bmiHistory.map((record) => (
                    <tr key={record.id}>
                      <td>{formatDate(record.created_at)}</td>
                      <td>{record.height} cm</td>
                      <td>{record.weight} kg</td>
                      <td className="fw-semibold">{record.bmi_value}</td>
                      <td>
                        <span
                          className="badge rounded-pill"
                          style={getStatusBadgeStyle(record.bmi_status)}
                        >
                          {record.bmi_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default BMI;