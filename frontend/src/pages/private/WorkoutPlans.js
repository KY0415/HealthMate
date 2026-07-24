import DashboardLayout from '../../layouts/DashboardLayout';
import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

function WorkoutPlans() {
  const [userData, setUserData] = useState(null);
  const [savedWorkoutPlan, setSavedWorkoutPlan] = useState(null);

  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [activating, setActivating] = useState(false);
  const [deactivating, setDeactivating] = useState(false);

  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  const [workoutPlan, setWorkoutPlan] = useState(null);
  const [rawWorkoutPlan, setRawWorkoutPlan] = useState('');
  const [showSavedPlan, setShowSavedPlan] = useState(false);

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem('access');

    return {
      Authorization: `Bearer ${token}`,
    };
  }, []);

  const fetchInitialData = useCallback(async () => {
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

      setUserData(profileResponse.data);

      const planResponse = await axios.get(
        'http://127.0.0.1:8000/api/plans/workout-plan/',
        {
          headers: getAuthHeaders(),
        }
      );

      if (planResponse.data.exists) {
        setSavedWorkoutPlan(planResponse.data.plan);
      } else {
        setSavedWorkoutPlan(null);
      }
    } catch (err) {
      console.error('Error loading workout plan page:', err);
      setError('Failed to load workout plan information. Please login again.');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const formatGoal = (goal) => {
    if (!goal) return 'Personalized Goal';

    const goalMap = {
      lose_weight: 'Weight Loss',
      gain_weight: 'Healthy Weight Gain',
      maintain: 'Maintain Fitness',
      maintain_weight: 'Maintain Fitness',
    };

    return goalMap[goal] || goal.replace(/_/g, ' ');
  };

  const calculateBMI = (heightCm, weightKg) => {
    const height = Number(heightCm);
    const weight = Number(weightKg);

    if (!height || !weight) return null;

    const heightMeter = height / 100;
    return Number((weight / (heightMeter * heightMeter)).toFixed(1));
  };

  const getBMICategory = (bmi) => {
    if (!bmi) return 'unknown';

    if (bmi < 18.5) return 'underweight';
    if (bmi >= 18.5 && bmi < 25) return 'normal';
    if (bmi >= 25 && bmi < 30) return 'overweight';
    return 'obese';
  };

  const getBmiGoalGuidance = (bmiCategory, goal) => {
    const caseKey = `${bmiCategory}_${goal}`;

    const guidanceMap = {
      underweight_lose_weight:
        'The user is underweight but selected weight loss. This is a mismatch. Avoid aggressive fat-loss workouts. Focus on safe movement, light strength, mobility, and healthy weight improvement.',
      underweight_gain_weight:
        'The user is underweight and selected weight gain. This is logical. Focus on beginner-friendly strength training, progressive overload, recovery, and lean muscle support.',
      underweight_maintain:
        'The user is underweight and selected maintain. This may not be ideal. Provide a safe maintenance routine with light strength, mobility, and gentle muscle-building support.',

      normal_lose_weight:
        'The user has normal BMI and selected weight loss. This can be acceptable only as mild fat loss or fitness improvement. Avoid extreme cardio or overtraining.',
      normal_gain_weight:
        'The user has normal BMI and selected weight gain. Focus on lean muscle gain, strength training, progressive overload, and enough recovery.',
      normal_maintain:
        'The user has normal BMI and selected maintain. This is logical. Focus on balanced fitness, strength, mobility, and cardiovascular health.',

      overweight_lose_weight:
        'The user is overweight and selected weight loss. This is logical. Focus on low-impact cardio, walking, mobility, and beginner-friendly strength training.',
      overweight_gain_weight:
        'The user is overweight but selected weight gain. This is a mismatch. Avoid unhealthy weight-gain focus. Prioritize body recomposition, fat control, strength, and safe conditioning.',
      overweight_maintain:
        'The user is overweight and selected maintain. This is possible, but include healthy fat-control habits, low-impact cardio, strength training, and mobility.',

      obese_lose_weight:
        'The user is obese and selected weight loss. This is logical. Focus on low-impact cardio, walking, joint-safe movement, mobility, and gradual strength training.',
      obese_gain_weight:
        'The user is obese but selected weight gain. This is a mismatch. Do not create a weight-gain workout plan. Prioritize safe fat loss, mobility, low-impact cardio, and medical safety.',
      obese_maintain:
        'The user is obese and selected maintain. This may not be ideal. Provide a safe routine but gently focus on gradual fat loss habits, mobility, and low-impact activity.',
    };

    return (
      guidanceMap[caseKey] ||
      'Create a safe personalized workout plan based on the user profile.'
    );
  };

  const extractTextFromPuterResponse = (response) => {
    if (!response) {
      return '';
    }

    if (typeof response === 'string') {
      return response;
    }

    const possibleText =
      response?.message?.content ||
      response?.text ||
      response?.content ||
      response?.choices?.[0]?.message?.content ||
      response?.choices?.[0]?.text ||
      '';

    if (typeof possibleText === 'string') {
      return possibleText;
    }

    if (Array.isArray(possibleText)) {
      return possibleText
        .map((item) => {
          if (typeof item === 'string') return item;
          if (typeof item?.text === 'string') return item.text;
          if (typeof item?.content === 'string') return item.content;
          return JSON.stringify(item);
        })
        .join('\n');
    }

    if (typeof possibleText === 'object') {
      if (typeof possibleText.text === 'string') {
        return possibleText.text;
      }

      if (typeof possibleText.content === 'string') {
        return possibleText.content;
      }

      return JSON.stringify(possibleText);
    }

    return String(possibleText);
  };

  const cleanJsonText = (text) => {
    if (!text) return '';

    let cleaned = text.trim();

    cleaned = cleaned.replace(/^```json/i, '');
    cleaned = cleaned.replace(/^```/i, '');
    cleaned = cleaned.replace(/```$/i, '');
    cleaned = cleaned.trim();

    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');

    if (firstBrace !== -1 && lastBrace !== -1) {
      cleaned = cleaned.substring(firstBrace, lastBrace + 1);
    }

    return cleaned;
  };

  const listToText = (items) => {
    if (!items) return '';

    if (Array.isArray(items)) {
      return items.join('\n');
    }

    return String(items);
  };

  const normalizeDifficulty = (difficulty) => {
    const value = String(difficulty || '').toLowerCase();

    if (value.includes('advanced')) return 'advanced';
    if (value.includes('intermediate')) return 'intermediate';

    return 'beginner';
  };

  const buildWorkoutSavePayload = (parsedPlan) => {
    const weeklyPlan = parsedPlan.weekly_plan || [];

    const firstWorkoutDay = weeklyPlan.find(
      (day) => Array.isArray(day.exercises) && day.exercises.length > 0
    );

    const firstCooldownDay = weeklyPlan.find(
      (day) => Array.isArray(day.cool_down) && day.cool_down.length > 0
    );

    const safeGoal = ['lose_weight', 'gain_weight', 'maintain'].includes(
      userData?.goal
    )
      ? userData.goal
      : 'maintain';

    return {
      goal_type: safeGoal,
      title: parsedPlan.title || 'Personalized Workout Plan',
      short_description: parsedPlan.short_description || '',
      goal_label: parsedPlan.goal_label || formatGoal(safeGoal),
      difficulty: normalizeDifficulty(parsedPlan.card?.difficulty),
      card_data: parsedPlan.card || {},
      plan_data: parsedPlan,
      weekly_schedule: weeklyPlan,
      warmup: listToText(firstWorkoutDay?.warm_up),
      cooldown: listToText(firstCooldownDay?.cool_down),
      general_tips: listToText(parsedPlan.general_tips),
      precautions: listToText(parsedPlan.precautions),
      disclaimer:
        parsedPlan.disclaimer ||
        'This workout plan is for general fitness guidance only. Consult a qualified healthcare professional before starting a new exercise program.',
    };
  };

  const saveWorkoutPlanToDatabase = async (parsedPlan) => {
    const payload = buildWorkoutSavePayload(parsedPlan);

    const response = await axios.post(
      'http://127.0.0.1:8000/api/plans/workout-plan/',
      payload,
      {
        headers: getAuthHeaders(),
      }
    );

    return response.data.plan;
  };

  const activateWorkoutPlan = async () => {
    try {
      setError(null);
      setSuccessMessage('');

      if (!workoutPlan) {
        setError('No preview workout plan found to activate.');
        return;
      }

      setActivating(true);

      const savedPlan = await saveWorkoutPlanToDatabase(workoutPlan);

      setSavedWorkoutPlan(savedPlan);
      setWorkoutPlan(null);
      setShowSavedPlan(true);
      setSuccessMessage('Workout plan activated and saved successfully.');
    } catch (err) {
      console.error('Error activating workout plan:', err);

      const backendError =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        'Failed to activate workout plan. Please try again.';

      setError(backendError);
    } finally {
      setActivating(false);
    }
  };

  const deactivateWorkoutPlan = async () => {
    try {
      setError(null);
      setSuccessMessage('');
      setDeactivating(true);

      await axios.delete('http://127.0.0.1:8000/api/plans/workout-plan/', {
        headers: getAuthHeaders(),
      });

      setSavedWorkoutPlan(null);
      setWorkoutPlan(null);
      setShowSavedPlan(false);
      setSuccessMessage(
        'Workout plan deactivated successfully. You can generate a new plan now.'
      );
    } catch (err) {
      console.error('Error deactivating workout plan:', err);

      const backendError =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        'Failed to deactivate workout plan. Please try again.';

      setError(backendError);
    } finally {
      setDeactivating(false);
    }
  };

  const keepCurrentPlan = () => {
    setWorkoutPlan(null);
    setShowSavedPlan(true);
    setError(null);
    setSuccessMessage('Your current saved workout plan is still active.');
  };

  const loadPuter = async () => {
    const puterModule = await import('@heyputer/puter.js');
    return puterModule.default || puterModule;
  };

  const generateWorkoutPlan = async () => {
    try {
      if (!userData) {
        setError('User information not found.');
        return;
      }

      setAiLoading(true);
      setError(null);
      setSuccessMessage('');
      setRawWorkoutPlan('');

      const bloodPressure = userData.bp || userData.blood_pressure || 'normal';

      const bmi = calculateBMI(userData.height, userData.weight);
      const bmiCategory = getBMICategory(bmi);
      const bmiGoalGuidance = getBmiGoalGuidance(bmiCategory, userData.goal);

      const prompt = `
You are a professional fitness assistant for a health and wellness app called HealthMate.

Generate a personalized workout plan for the user based on the provided user information.

User Information:
Age: ${userData.age}
Gender: ${userData.gender}
Height: ${userData.height} cm
Weight: ${userData.weight} kg
BMI: ${bmi || 'Not available'}
BMI Category: ${bmiCategory}
Goal: ${userData.goal}
Readable Goal: ${formatGoal(userData.goal)}
Activity Level: ${userData.activity_level}
Diabetes: ${userData.diabetes}
Blood Pressure: ${bloodPressure}

BMI and Goal Safety Logic:
${bmiGoalGuidance}

Important Safety Instruction:
If the user's selected goal does not match the user's BMI category or health condition, do not blindly follow the unsafe goal. Prioritize the user's current health condition and create the safest practical workout plan.

Response Rules:
1. Return ONLY valid JSON.
2. Do not use markdown.
3. Do not use code block.
4. Do not write any explanation before or after the JSON.
5. Keep the workout plan practical, beginner-friendly, and safe.
6. Do not suggest extreme, risky, or very heavy exercises.
7. Include warm-up and cool-down guidance.
8. If the user is overweight, obese, beginner, diabetic, or has blood pressure issues, include clear safety precautions.
9. Use simple language suitable for a normal user.
10. Keep every field concise but useful.
11. Do not leave any field empty.
12. If the selected goal does not match the user's height and weight condition, prioritize a safer fitness plan.
13. Keep the workout plan concise and not too long.
14. Each workout day should include maximum 3 exercises.
15. Day 6 and Day 7 should be rest, recovery, walking, or light stretching only.
16. Exercise notes should be short, maximum 1 sentence.
17. Do not add too many alternative exercises.
18. Keep the full weekly plan easy to read and suitable for a beginner.

Goal Instructions:
- If goal is lose_weight, focus on fat loss, walking, cardio, mobility, and light strength training.
- If goal is gain_weight, focus on beginner-friendly strength training, progressive overload, and lean muscle support.
- If goal is maintain, focus on balanced fitness, mobility, strength, and general health.

Return the JSON using exactly this structure:

{
  "plan_type": "workout",
  "title": "Personalized Workout Plan",
  "short_description": "A short summary of the workout plan in 1 or 2 sentences.",
  "goal_label": "Readable goal name such as Weight Loss, Healthy Weight Gain, or Maintain Fitness",
  "card": {
    "difficulty": "Beginner, Intermediate, or Advanced",
    "schedule": "Example: 4 days/week",
    "focus": "Main workout focus",
    "points": [
      "Short card point 1",
      "Short card point 2",
      "Short card point 3"
    ]
  },
  "overview": "Brief explanation of why this workout plan suits the user.",
  "weekly_plan": [
    {
      "day": "Day 1",
      "focus": "Workout focus",
      "warm_up": [
        "Warm-up activity 1",
        "Warm-up activity 2"
      ],
      "exercises": [
        {
          "name": "Exercise name",
          "sets": "Number of sets",
          "reps_or_duration": "Reps or duration",
          "notes": "Simple instruction"
        }
      ],
      "cool_down": [
        "Cool-down activity 1",
        "Cool-down activity 2"
      ]
    },
    {
      "day": "Day 2",
      "focus": "Workout focus",
      "warm_up": [
        "Warm-up activity 1",
        "Warm-up activity 2"
      ],
      "exercises": [
        {
          "name": "Exercise name",
          "sets": "Number of sets",
          "reps_or_duration": "Reps or duration",
          "notes": "Simple instruction"
        }
      ],
      "cool_down": [
        "Cool-down activity 1",
        "Cool-down activity 2"
      ]
    },
    {
      "day": "Day 3",
      "focus": "Workout focus",
      "warm_up": [
        "Warm-up activity 1",
        "Warm-up activity 2"
      ],
      "exercises": [
        {
          "name": "Exercise name",
          "sets": "Number of sets",
          "reps_or_duration": "Reps or duration",
          "notes": "Simple instruction"
        }
      ],
      "cool_down": [
        "Cool-down activity 1",
        "Cool-down activity 2"
      ]
    },
    {
      "day": "Day 4",
      "focus": "Workout focus or recovery",
      "warm_up": [
        "Warm-up activity 1"
      ],
      "exercises": [
        {
          "name": "Exercise or recovery activity",
          "sets": "Number of sets or not applicable",
          "reps_or_duration": "Reps or duration",
          "notes": "Simple instruction"
        }
      ],
      "cool_down": [
        "Cool-down activity 1"
      ]
    },
    {
      "day": "Day 5",
      "focus": "Workout focus or light activity",
      "warm_up": [
        "Warm-up activity 1"
      ],
      "exercises": [
        {
          "name": "Exercise or light activity",
          "sets": "Number of sets or not applicable",
          "reps_or_duration": "Reps or duration",
          "notes": "Simple instruction"
        }
      ],
      "cool_down": [
        "Cool-down activity 1"
      ]
    },
    {
      "day": "Day 6",
      "focus": "Light activity or recovery",
      "warm_up": [
        "Light warm-up"
      ],
      "exercises": [
        {
          "name": "Light activity",
          "sets": "Not applicable",
          "reps_or_duration": "Duration",
          "notes": "Simple instruction"
        }
      ],
      "cool_down": [
        "Gentle stretching"
      ]
    },
    {
      "day": "Day 7",
      "focus": "Rest or recovery",
      "warm_up": [
        "Optional light movement"
      ],
      "exercises": [
        {
          "name": "Rest or light walk",
          "sets": "Not applicable",
          "reps_or_duration": "Optional duration",
          "notes": "Recovery day"
        }
      ],
      "cool_down": [
        "Gentle stretching"
      ]
    }
  ],
  "general_tips": [
    "Tip 1",
    "Tip 2",
    "Tip 3"
  ],
  "precautions": [
    "Precaution 1",
    "Precaution 2",
    "Precaution 3"
  ],
  "disclaimer": "This workout plan is for general fitness guidance only. Consult a qualified healthcare professional before starting a new exercise program."
}
`;

      const puter = await loadPuter();
      const response = await puter.ai.chat(prompt);

      if (response?.success === false) {
        const errorMessage =
          response.error?.message ||
          response.error?.code ||
          JSON.stringify(response.error);

        setError(`Puter error: ${errorMessage}`);
        return;
      }

      const responseText = extractTextFromPuterResponse(response);
      const cleanedJson = cleanJsonText(responseText);

      setRawWorkoutPlan(responseText);

      try {
        const parsedPlan = JSON.parse(cleanedJson);

        setWorkoutPlan(parsedPlan);
        setShowSavedPlan(true);
        setSuccessMessage(
          'Workout plan generated successfully. Review it and activate it if you want to save it.'
        );
      } catch (parseError) {
        console.error('Workout plan parse error:', parseError);
        console.log('Raw workout AI text:', responseText);

        setError(
          'AI generated the workout plan, but there was a problem parsing it. Check console for details.'
        );
      }
    } catch (error) {
      console.error('Full Puter Workout Error:', error);

      const errorMessage =
        error?.error?.message ||
        error?.message ||
        error?.code ||
        JSON.stringify(error);

      setError(`Failed to generate AI workout plan. Reason: ${errorMessage}`);
    } finally {
      setAiLoading(false);
    }
  };

  const renderList = (items) => {
    if (!items || !Array.isArray(items)) return null;

    return (
      <ul className="mb-0 ps-3">
        {items.map((item, index) => (
          <li className="mb-1" key={index}>
            {item}
          </li>
        ))}
      </ul>
    );
  };

  const renderExercises = (exercises) => {
    if (!exercises || !Array.isArray(exercises)) return null;

    return (
      <div className="mt-2">
        {exercises.map((exercise, index) => (
          <div key={index} className="p-3 rounded-3 bg-white border mb-2">
            <p className="fw-bold mb-1">{exercise.name}</p>

            <div className="row g-2">
              <div className="col-sm-6">
                <small className="text-muted d-block">Sets</small>
                <p className="mb-0">{exercise.sets}</p>
              </div>

              <div className="col-sm-6">
                <small className="text-muted d-block">Reps/Duration</small>
                <p className="mb-0">{exercise.reps_or_duration}</p>
              </div>
            </div>

            {exercise.notes && (
              <p className="mb-0 mt-2 text-muted">{exercise.notes}</p>
            )}
          </div>
        ))}
      </div>
    );
  };

  const getPlanForDisplay = () => {
    if (workoutPlan) return workoutPlan;

    if (savedWorkoutPlan?.plan_data) {
      return savedWorkoutPlan.plan_data;
    }

    return null;
  };

  const renderSmallStat = (label, value) => {
    return (
      <div className="p-3 rounded-3 bg-light h-100">
        <small className="text-muted d-block mb-1">{label}</small>
        <p className="fw-semibold mb-0">{value || 'Not available'}</p>
      </div>
    );
  };

  const renderGenerateCard = () => {
    const goalLabel = formatGoal(userData?.goal);

    return (
      <div className="col-xl-7 col-lg-8 col-md-10 col-12">
        <div className="premium-card h-100">
          <div className="card-body p-4">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h3 className="fw-bold mb-2">Personalized Workout Plan</h3>
                <p className="text-muted mb-0">
                  Generate a safe workout routine based on your health profile,
                  BMI, goal, and activity level.
                </p>
              </div>

              <span className="badge rounded-pill bg-light text-dark border">
                AI fitness
              </span>
            </div>

            <div className="row g-3 my-4">
              <div className="col-md-4">
                {renderSmallStat('Goal', goalLabel)}
              </div>

              <div className="col-md-4">
                {renderSmallStat('Difficulty', 'Estimated after generation')}
              </div>

              <div className="col-md-4">
                {renderSmallStat('Schedule', 'Weekly workout structure')}
              </div>
            </div>

            <div className="alert alert-light border mb-4">
              <small>
                A generated workout plan will be shown as a preview first. It
                will only be saved after you activate it.
              </small>
            </div>

            <div className="d-flex flex-wrap gap-2 mb-4">
              <span className="badge rounded-pill bg-light text-dark border">
                BMI-aware
              </span>
              <span className="badge rounded-pill bg-light text-dark border">
                Goal-based
              </span>
              <span className="badge rounded-pill bg-light text-dark border">
                Safety-aware
              </span>
              <span className="badge rounded-pill bg-light text-dark border">
                Beginner-friendly
              </span>
            </div>

            <button
              className="btn text-white fw-semibold rounded-pill px-4 py-2"
              style={{
                background: 'linear-gradient(90deg, #9a5b35, #c85670)',
                border: 'none',
              }}
              onClick={generateWorkoutPlan}
              disabled={aiLoading}
            >
              {aiLoading
                ? 'Generating Your Workout Plan...'
                : 'Generate Your Personalized Workout Plan'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderSavedPlanCard = () => {
    return (
      <div className="col-xl-7 col-lg-8 col-md-10 col-12">
        <div className="premium-card h-100">
          <div className="card-body p-4">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h3 className="fw-bold mb-2">Active Workout Plan</h3>
                <p className="text-muted mb-0">
                  You have an active saved workout plan. You can view it, try a
                  new preview, or deactivate it from the full plan view.
                </p>
              </div>

              <span className="badge rounded-pill bg-light text-dark border">
                Active
              </span>
            </div>

            <div className="row g-3 my-4">
              <div className="col-md-4">
                {renderSmallStat(
                  'Title',
                  savedWorkoutPlan?.title || 'Personalized Workout Plan'
                )}
              </div>

              <div className="col-md-4">
                {renderSmallStat(
                  'Goal',
                  savedWorkoutPlan?.goal_label ||
                    formatGoal(savedWorkoutPlan?.goal_type)
                )}
              </div>

              <div className="col-md-4">
                {renderSmallStat(
                  'Difficulty',
                  savedWorkoutPlan?.card_data?.difficulty ||
                    savedWorkoutPlan?.difficulty ||
                    'Saved'
                )}
              </div>
            </div>

            <div className="alert alert-light border mb-4">
              <small>
                Your active workout plan stays saved until you deactivate it or
                activate a newly generated preview plan.
              </small>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                className="btn text-white fw-semibold rounded-pill px-4 py-2"
                style={{
                  background: 'linear-gradient(90deg, #9a5b35, #c85670)',
                  border: 'none',
                }}
                onClick={() => setShowSavedPlan(true)}
              >
                View Active Plan
              </button>

              <button
                className="btn soft-btn-outline fw-semibold rounded-pill px-4 py-2"
                onClick={generateWorkoutPlan}
                disabled={aiLoading}
              >
                {aiLoading ? 'Generating...' : 'Try New Plan'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderPlanActionBox = () => {
    if (workoutPlan) {
      return (
        <div className="alert alert-light border mt-4 mb-0">
          <h6 className="fw-bold mb-2">Preview Plan</h6>

          <p className="mb-3">
            This workout plan is only a preview. Activate it if you want to save
            and use it as your current workout plan.
          </p>

          <div className="d-flex flex-wrap gap-2">
            <button
              className="btn soft-btn-primary px-4 rounded-pill"
              onClick={activateWorkoutPlan}
              disabled={activating || aiLoading}
            >
              {activating ? 'Activating...' : 'Activate This Plan'}
            </button>

            <button
              className="btn soft-btn-outline px-4 rounded-pill"
              onClick={generateWorkoutPlan}
              disabled={aiLoading || activating}
            >
              {aiLoading ? 'Generating...' : 'Try New Plan'}
            </button>

            {savedWorkoutPlan && (
              <button
                className="btn btn-outline-secondary px-4 rounded-pill"
                onClick={keepCurrentPlan}
                disabled={aiLoading || activating}
              >
                Keep Current Plan
              </button>
            )}
          </div>
        </div>
      );
    }

    if (savedWorkoutPlan) {
      return (
        <div className="alert alert-light border mt-4 mb-0">
          <h6 className="fw-bold mb-2">Active Plan</h6>

          <p className="mb-3">
            This is your active saved workout plan. You can deactivate it if you
            no longer want to use this plan.
          </p>

          <div className="d-flex flex-wrap gap-2">
            <button
              className="btn soft-btn-outline px-4 rounded-pill"
              onClick={generateWorkoutPlan}
              disabled={aiLoading || deactivating}
            >
              {aiLoading ? 'Generating...' : 'Try New Plan'}
            </button>

            <button
              className="btn btn-outline-danger px-4 rounded-pill"
              onClick={deactivateWorkoutPlan}
              disabled={deactivating || aiLoading}
            >
              {deactivating ? 'Deactivating...' : 'Deactivate Plan'}
            </button>
          </div>
        </div>
      );
    }

    return null;
  };

  const renderPlanDetails = () => {
    const plan = getPlanForDisplay();

    if (!plan) {
      return renderGenerateCard();
    }

    return (
      <div className="col-12">
        <div className="premium-card mb-4">
          <div className="card-body p-4">
            <div className="d-flex justify-content-between align-items-start mb-4">
              <div>
                <h3 className="fw-bold mb-2">
                  {plan.title || 'Personalized Workout Plan'}
                </h3>

                <p className="text-muted mb-0">
                  {plan.short_description ||
                    'Your personalized workout plan is ready.'}
                </p>
              </div>

              <span className="badge rounded-pill bg-light text-dark border">
                {workoutPlan ? 'Preview plan' : 'Active plan'}
              </span>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-md-4">
                {renderSmallStat('Goal', plan.goal_label)}
              </div>

              <div className="col-md-4">
                {renderSmallStat('Difficulty', plan.card?.difficulty)}
              </div>

              <div className="col-md-4">
                {renderSmallStat('Schedule', plan.card?.schedule)}
              </div>
            </div>

            <div className="p-4 rounded-4 bg-light border mb-4">
              <h5 className="fw-bold mb-2">Overview</h5>
              <p className="mb-0 text-muted">{plan.overview}</p>
            </div>

            <h5 className="fw-bold mt-4 mb-3">Weekly Workout Plan</h5>

            <div className="row g-3">
              {plan.weekly_plan?.map((dayPlan, index) => (
                <div className="col-lg-6 col-12" key={index}>
                  <div className="p-3 rounded-3 bg-light border h-100">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <h5 className="fw-bold mb-1">{dayPlan.day}</h5>
                        <p className="text-muted mb-0">{dayPlan.focus}</p>
                      </div>

                      <span className="badge rounded-pill bg-white text-dark border">
                        Day {index + 1}
                      </span>
                    </div>

                    <h6 className="fw-bold mt-3">Warm-up</h6>
                    {renderList(dayPlan.warm_up)}

                    <h6 className="fw-bold mt-3">Exercises</h6>
                    {renderExercises(dayPlan.exercises)}

                    <h6 className="fw-bold mt-3">Cool-down</h6>
                    {renderList(dayPlan.cool_down)}
                  </div>
                </div>
              ))}
            </div>

            <div className="row g-3 mt-4">
              <div className="col-lg-6">
                <div className="p-3 rounded-3 bg-light border h-100">
                  <h6 className="fw-bold">General Tips</h6>
                  {renderList(plan.general_tips)}
                </div>
              </div>

              <div className="col-lg-6">
                <div className="p-3 rounded-3 bg-light border h-100">
                  <h6 className="fw-bold">Precautions</h6>
                  {renderList(plan.precautions)}
                </div>
              </div>
            </div>

            <div className="alert alert-warning mt-4 mb-0">
              {plan.disclaimer}
            </div>

            {renderPlanActionBox()}
          </div>
        </div>
      </div>
    );
  };

  const renderMainContent = () => {
    if (savedWorkoutPlan && !showSavedPlan && !workoutPlan) {
      return renderSavedPlanCard();
    }

    if (showSavedPlan || workoutPlan) {
      return renderPlanDetails();
    }

    return renderGenerateCard();
  };

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <DashboardLayout
      title="Workout Plans"
      subtitle="Personalized exercise routines based on your fitness goal"
    >
      <div className="premium-page-banner banner-workout mb-4">
        <div>
          <h2 className="fw-bold mb-2">Train smarter for your goal</h2>
          <p className="mb-0" style={{ maxWidth: '580px' }}>
            Generate a personalized workout routine, preview it first, and
            activate it only when it fits your preference.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {successMessage && (
        <div className="alert alert-success">{successMessage}</div>
      )}

      {rawWorkoutPlan && error && (
        <div className="premium-card mt-3">
          <div className="card-body p-4">
            <h5 className="fw-bold">Raw AI Response</h5>
            <pre style={{ whiteSpace: 'pre-wrap' }}>{rawWorkoutPlan}</pre>
          </div>
        </div>
      )}

      <div className="row g-4">{renderMainContent()}</div>
    </DashboardLayout>
  );
}

export default WorkoutPlans;