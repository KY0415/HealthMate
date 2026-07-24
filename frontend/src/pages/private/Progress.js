import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

function Progress() {
  const [summary, setSummary] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [history, setHistory] = useState([]);

  const [weight, setWeight] = useState('');
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');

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

  const getTodayDate = useCallback(() => {
    return new Date().toISOString().split('T')[0];
  }, []);

  const fetchProgressData = useCallback(async () => {
    try {
      const token = localStorage.getItem('access');

      if (!token) {
        setError('Please login again. Access token not found.');
        return;
      }

      const response = await axios.get(
        'http://127.0.0.1:8000/api/health/progress/',
        {
          headers: getAuthHeaders(),
        }
      );

      setSummary(response.data.summary);
      setChartData(response.data.chart_data || []);
      setHistory(response.data.history || []);

      if (response.data.summary?.current_weight) {
        setWeight(response.data.summary.current_weight);
      }

      setDate(getTodayDate());
    } catch (err) {
      console.error('Error loading progress data:', err);
      setError('Failed to load progress data. Please login again.');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders, getTodayDate]);

  useEffect(() => {
    fetchProgressData();
  }, [fetchProgressData]);

  const saveProgressRecord = async () => {
    try {
      setError(null);
      setSuccessMessage('');

      if (!weight || !date) {
        setError('Weight and date are required.');
        return;
      }

      if (Number(weight) <= 0) {
        setError('Weight must be greater than 0.');
        return;
      }

      setSaving(true);

      await axios.post(
        'http://127.0.0.1:8000/api/health/progress/',
        {
          weight: Number(weight),
          date: date,
          note: note,
        },
        {
          headers: getAuthHeaders(),
        }
      );

      setSuccessMessage('Progress record saved successfully.');
      setNote('');

      await fetchProgressData();
    } catch (err) {
      console.error('Error saving progress record:', err);

      const backendError =
        err.response?.data?.error ||
        'Failed to save progress record. Please try again.';

      setError(backendError);
    } finally {
      setSaving(false);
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

  const formatWeightChange = (change) => {
    if (change === null || change === undefined) return '0 kg';

    if (change > 0) return `+${change} kg`;
    if (change < 0) return `${change} kg`;

    return '0 kg';
  };

  const getGoalStatusClass = (status) => {
    if (status === 'On Track') return 'metric-gold';
    if (status === 'Needs Attention') return 'metric-rose';
    if (status === 'Stable') return 'metric-charcoal';
    return 'metric-charcoal';
  };

  const getGoalStatusBadgeStyle = (status) => {
    if (status === 'On Track') {
      return {
        background: '#e8f5ee',
        color: '#198754',
        border: '1px solid #bfe5cf',
      };
    }

    if (status === 'Needs Attention') {
      return {
        background: '#fdecef',
        color: '#b56576',
        border: '1px solid #efc2cc',
      };
    }

    if (status === 'Stable') {
      return {
        background: '#f4e8df',
        color: '#7f5539',
        border: '1px solid #e4c8b8',
      };
    }

    return {
      background: '#f8f9fa',
      color: '#6c757d',
      border: '1px solid #dee2e6',
    };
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

  const hasProgressRecords = history.length > 0;

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <DashboardLayout
      title="Progress"
      subtitle="Track your physical improvement over time"
    >
      <div className="premium-page-banner banner-progress mb-4">
        <div>
          <h2 className="fw-bold mb-2">Visualize your health journey</h2>
          <p className="mb-0" style={{ maxWidth: '580px' }}>
            Track weight updates, BMI status, and progress records to understand
            how your wellness journey is moving over time.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {successMessage && (
        <div className="alert alert-success">{successMessage}</div>
      )}

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="premium-stat-card h-100">
            <div className="card-body p-4">
              <p className="text-muted mb-2">Current Weight</p>
              <h3 className="fw-bold metric-charcoal mb-1">
                {summary?.current_weight || '--'} kg
              </h3>
              <small className="text-muted">
                {hasProgressRecords
                  ? 'Latest saved progress record'
                  : 'Based on your profile weight'}
              </small>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="premium-stat-card h-100">
            <div className="card-body p-4">
              <p className="text-muted mb-2">Latest BMI</p>

              {summary?.latest_bmi ? (
                <>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <h3 className="fw-bold metric-rose mb-0">
                      {summary.latest_bmi.bmi_value}
                    </h3>

                    <span
                      className="badge rounded-pill"
                      style={getBmiBadgeStyle(summary.latest_bmi.bmi_status)}
                    >
                      {summary.latest_bmi.bmi_status}
                    </span>
                  </div>

                  <small className="text-muted">
                    Latest saved BMI tracker record
                  </small>
                </>
              ) : (
                <>
                  <h5 className="fw-bold metric-rose mb-2">
                    Not yet calculated
                  </h5>

                  <p className="mb-3 text-muted">
                    Calculate your BMI first to track your health progress more
                    clearly.
                  </p>

                  <Link to="/bmi" className="btn soft-btn-outline btn-sm rounded-pill">
                    Calculate BMI
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="premium-stat-card h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <p className="text-muted mb-0">Goal Status</p>

                <span
                  className="badge rounded-pill"
                  style={getGoalStatusBadgeStyle(summary?.goal_status)}
                >
                  {summary?.goal_status || 'Not Started'}
                </span>
              </div>

              <h3 className={`fw-bold ${getGoalStatusClass(summary?.goal_status)} mb-1`}>
                {summary?.goal_status || 'Not Started'}
              </h3>

              <small className="text-muted">
                Goal: {summary?.goal_label || 'Personalized Goal'}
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
                <div>
                  <h5 className="fw-bold mb-1">Weight Progress Chart</h5>
                  <p className="text-muted mb-0">
                    Visual overview of your saved weight records.
                  </p>
                </div>

                <span className="badge rounded-pill bg-light text-dark border">
                  {history.length} record{history.length === 1 ? '' : 's'}
                </span>
              </div>

              {chartData.length === 0 ? (
                <div className="p-4 rounded-4 bg-light border">
                  <h6 className="fw-bold mb-2">No chart data yet</h6>
                  <p className="text-muted mb-0">
                    Add your first progress record to see your weight progress
                    chart here.
                  </p>
                </div>
              ) : (
                <div style={{ width: '100%', minWidth: 0 }}>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="weight" fill="#7f5539" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="premium-card h-100">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-3">Weight Change Summary</h5>

              <div className="p-3 rounded-3 bg-light mb-3">
                <small className="text-muted">Starting Weight</small>
                <p className="fw-semibold mb-0">
                  {summary?.starting_weight || '--'} kg
                </p>
              </div>

              <div className="p-3 rounded-3 bg-light mb-3">
                <small className="text-muted">Current Weight</small>
                <p className="fw-semibold mb-0">
                  {summary?.current_weight || '--'} kg
                </p>
              </div>

              <div className="p-3 rounded-3 bg-light mb-3">
                <small className="text-muted">Total Change</small>
                <p className="fw-semibold mb-0">
                  {formatWeightChange(summary?.total_change)}
                </p>
              </div>

              <div className="alert alert-light border mb-0">
                {summary?.progress_message ||
                  'Add your first progress record to start tracking.'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="premium-card mt-4">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-start mb-4">
            <div>
              <h5 className="fw-bold mb-1">Add Progress Record</h5>
              <p className="text-muted mb-0">
                Save your latest weight update to monitor changes over time.
              </p>
            </div>

            <span className="badge rounded-pill bg-light text-dark border">
              Manual update
            </span>
          </div>

          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Weight (kg)</label>
              <input
                type="number"
                className="form-control soft-input"
                placeholder="Enter current weight"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Date</label>
              <input
                type="date"
                className="form-control soft-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Note</label>
              <input
                type="text"
                className="form-control soft-input"
                placeholder="Example: Walked daily this week"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-4">
            <button
              className="btn soft-btn-primary px-4 rounded-pill"
              onClick={saveProgressRecord}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Progress Record'}
            </button>
          </div>
        </div>
      </div>

      <div className="premium-card mt-4">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">Recent Progress Records</h5>

            <span className="badge rounded-pill bg-light text-dark border">
              {history.length} record{history.length === 1 ? '' : 's'}
            </span>
          </div>

          {history.length === 0 ? (
            <div className="p-4 rounded-4 bg-light border">
              <h6 className="fw-bold mb-2">No progress records found</h6>
              <p className="text-muted mb-0">
                Add your first progress record to start building your progress
                history.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle premium-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Weight</th>
                    <th>Note</th>
                  </tr>
                </thead>

                <tbody>
                  {history.map((record) => (
                    <tr key={record.id}>
                      <td>{formatDate(record.date)}</td>
                      <td className="fw-semibold">{record.weight} kg</td>
                      <td>{record.note || 'No note added'}</td>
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

export default Progress;