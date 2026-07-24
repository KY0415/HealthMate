import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function UserInformationForm() {
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState({
        age: '',
        gender: '',
        height: '',
        weight: '',
        diabetes: '',
        bp: '',
        activity_level: '', // Add activity level
        goal: '',            // Add goal
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setUserInfo({ ...userInfo, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const token = localStorage.getItem('access'); // Retrieve token from localStorage

        try {
            const response = await axios.post(
                'http://127.0.0.1:8000/api/users/user-info/',
                userInfo,
                {
                    headers: {
                        Authorization: `Bearer ${token}`, // Add token to the request header
                    },
                }
            );

            console.log(response);  // Log the entire response

            if (response.status === 200) {
                // Redirect to dashboard after successful submission
                navigate('/dashboard');
            }
        } catch (err) {
            console.error(err);  // Log any error that occurs
            setError('Failed to save information. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page-bg">
            <div className="container py-5">
                <div className="row justify-content-center align-items-center">
                    <div className="col-lg-6">
                        <div className="card border-0 glass-card">
                            <div className="card-body p-4 p-md-5">
                                <div className="text-center mb-4">
                                    <h2 className="fw-bold">User Information</h2>
                                    <p className="mb-0">Please fill in your details</p>
                                </div>

                                {error && <div className="alert alert-danger py-2">{error}</div>}

                                <form onSubmit={handleSubmit}>

                                    <div className="mb-3">
                                        <label className="form-label">Age</label>
                                        <input
                                            type="number"
                                            name="age"
                                            className="form-control"
                                            placeholder="Enter your age"
                                            value={userInfo.age}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Gender</label>
                                        <select
                                            name="gender"
                                            className="form-control"
                                            value={userInfo.gender}
                                            onChange={handleChange}
                                        >
                                            <option value="">Select Gender</option>
                                            <option value="male">Male</option>
                                            <option value="female">Female</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Height (cm)</label>
                                        <input
                                            type="number"
                                            name="height"
                                            className="form-control"
                                            placeholder="Enter your height"
                                            value={userInfo.height}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Weight (kg)</label>
                                        <input
                                            type="number"
                                            name="weight"
                                            className="form-control"
                                            placeholder="Enter your weight"
                                            value={userInfo.weight}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Do you have Diabetes?</label>
                                        <select
                                            name="diabetes"
                                            className="form-control"
                                            value={userInfo.diabetes}
                                            onChange={handleChange}
                                        >
                                            <option value="">Select</option>
                                            <option value="yes">Yes</option>
                                            <option value="no">No</option>
                                        </select>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Blood Pressure</label>
                                        <select
                                            name="bp"
                                            className="form-control"
                                            value={userInfo.bp}
                                            onChange={handleChange}
                                        >
                                            <option value="">Select</option>
                                            <option value="high">High</option>
                                            <option value="normal">Normal</option>
                                            <option value="low">Low</option>
                                        </select>
                                    </div>

                                    {/* New Fields */}
                                    <div className="mb-3">
                                        <label className="form-label">Activity Level</label>
                                        <select
                                            name="activity_level"
                                            className="form-control"
                                            value={userInfo.activity_level}
                                            onChange={handleChange}
                                        >
                                            <option value="">Select Activity Level</option>
                                            <option value="sedentary">Sedentary</option>
                                            <option value="light">Lightly Active</option>
                                            <option value="moderate">Moderately Active</option>
                                            <option value="active">Active</option>
                                        </select>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Goal</label>
                                        <select
                                            name="goal"
                                            className="form-control"
                                            value={userInfo.goal}
                                            onChange={handleChange}
                                        >
                                            <option value="">Select Goal</option>
                                            <option value="lose_weight">Lose Weight</option>
                                            <option value="gain_weight">Gain Weight</option>
                                            <option value="maintain">Maintain Weight</option>
                                        </select>
                                    </div>

                                    <div className="d-grid">
                                        <button
                                            type="submit"
                                            className="btn btn-success py-2 rounded-3"
                                            disabled={loading}
                                        >
                                            {loading ? 'Saving...' : 'Submit'}
                                        </button>
                                    </div>
                                </form>

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default UserInformationForm;