import DashboardLayout from '../../layouts/DashboardLayout';
import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

function DietPlans() {
  const [userData, setUserData] = useState(null);
  const [savedDietPlan, setSavedDietPlan] = useState(null);

  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [activating, setActivating] = useState(false);
  const [deactivating, setDeactivating] = useState(false);

  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  const [aiPlan, setAiPlan] = useState(null);
  const [rawAiPlan, setRawAiPlan] = useState('');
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
        'http://127.0.0.1:8000/api/plans/diet-plan/',
        {
          headers: getAuthHeaders(),
        }
      );

      if (planResponse.data.exists) {
        setSavedDietPlan(planResponse.data.plan);
      } else {
        setSavedDietPlan(null);
      }
    } catch (err) {
      console.error('Error loading diet plan page:', err);
      setError('Failed to load diet plan information. Please login again.');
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
      gain_weight: 'Weight Gain',
      maintain: 'Maintain Weight',
      maintain_weight: 'Maintain Weight',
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
        'The user is underweight but selected weight loss. This is a mismatch. Do not create an aggressive weight loss plan. Prioritize safe nutrition, energy, and healthy weight improvement.',
      underweight_gain_weight:
        'The user is underweight and selected weight gain. This is logical. Create a healthy calorie-surplus plan with protein, balanced meals, and safe gradual weight gain.',
      underweight_maintain:
        'The user is underweight and selected maintain weight. This may not be ideal. Provide a maintenance-style plan but gently support healthy nourishment and gradual improvement.',

      normal_lose_weight:
        'The user has normal BMI and selected weight loss. This can be acceptable only as mild fat loss. Avoid extreme calorie restriction.',
      normal_gain_weight:
        'The user has normal BMI and selected weight gain. Focus on lean weight gain, muscle-supporting nutrition, and balanced calories.',
      normal_maintain:
        'The user has normal BMI and selected maintain weight. This is logical. Focus on balanced nutrition and healthy routine.',

      overweight_lose_weight:
        'The user is overweight and selected weight loss. This is logical. Create a safe calorie-deficit diet plan with high satiety foods.',
      overweight_gain_weight:
        'The user is overweight but selected weight gain. This is a mismatch. Avoid unhealthy weight gain. Focus on body recomposition, protein, strength support, and fat control.',
      overweight_maintain:
        'The user is overweight and selected maintain weight. This is possible, but include healthy weight control habits and avoid further fat gain.',

      obese_lose_weight:
        'The user is obese and selected weight loss. This is logical. Create a safe, gradual, beginner-friendly weight loss diet plan.',
      obese_gain_weight:
        'The user is obese but selected weight gain. This is a mismatch. Do not create a weight gain diet. Prioritize safe fat loss, health protection, and medical precautions.',
      obese_maintain:
        'The user is obese and selected maintain weight. This may not be ideal. Provide a safe maintenance plan but gently recommend gradual fat loss habits.',
    };

    return (
      guidanceMap[caseKey] ||
      'Create a safe personalized diet plan based on the user profile.'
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

  const extractCaloriesNumber = (calorieText) => {
    if (!calorieText) return 0;

    const match = String(calorieText).match(/\d+/);
    return match ? Number(match[0]) : 0;
  };

  const buildDietSavePayload = (parsedPlan) => {
    const mealPlan = parsedPlan.meal_plan || {};

    const snacks = [
      ...(mealPlan.mid_morning_snack || []),
      ...(mealPlan.evening_snack || []),
    ];

    const safeGoal = ['lose_weight', 'gain_weight', 'maintain'].includes(
      userData?.goal
    )
      ? userData.goal
      : 'maintain';

    return {
      goal_type: safeGoal,
      title: parsedPlan.title || 'Personalized Diet Plan',
      short_description: parsedPlan.short_description || '',
      goal_label: parsedPlan.goal_label || formatGoal(safeGoal),
      card_data: parsedPlan.card || {},
      plan_data: parsedPlan,
      daily_calorie_target: extractCaloriesNumber(
        parsedPlan.daily_target?.calories || parsedPlan.card?.calories
      ),
      breakfast: listToText(mealPlan.breakfast),
      lunch: listToText(mealPlan.lunch),
      dinner: listToText(mealPlan.dinner),
      snacks: listToText(snacks),
      foods_to_avoid: listToText(parsedPlan.foods_to_avoid),
      health_tips: listToText(parsedPlan.health_tips),
      precautions: listToText(parsedPlan.precautions),
      disclaimer:
        parsedPlan.disclaimer ||
        'This plan is for general wellness guidance only. Consult a qualified healthcare professional for medical advice.',
    };
  };

  const saveDietPlanToDatabase = async (parsedPlan) => {
    const payload = buildDietSavePayload(parsedPlan);

    const response = await axios.post(
      'http://127.0.0.1:8000/api/plans/diet-plan/',
      payload,
      {
        headers: getAuthHeaders(),
      }
    );

    return response.data.plan;
  };

  const activateDietPlan = async () => {
    try {
      setError(null);
      setSuccessMessage('');

      if (!aiPlan) {
        setError('No preview diet plan found to activate.');
        return;
      }

      setActivating(true);

      const savedPlan = await saveDietPlanToDatabase(aiPlan);

      setSavedDietPlan(savedPlan);
      setAiPlan(null);
      setShowSavedPlan(true);
      setSuccessMessage('Diet plan activated and saved successfully.');
    } catch (err) {
      console.error('Error activating diet plan:', err);

      const backendError =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        'Failed to activate diet plan. Please try again.';

      setError(backendError);
    } finally {
      setActivating(false);
    }
  };

  const deactivateDietPlan = async () => {
    try {
      setError(null);
      setSuccessMessage('');
      setDeactivating(true);

      await axios.delete('http://127.0.0.1:8000/api/plans/diet-plan/', {
        headers: getAuthHeaders(),
      });

      setSavedDietPlan(null);
      setAiPlan(null);
      setShowSavedPlan(false);
      setSuccessMessage(
        'Diet plan deactivated successfully. You can generate a new plan now.'
      );
    } catch (err) {
      console.error('Error deactivating diet plan:', err);

      const backendError =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        'Failed to deactivate diet plan. Please try again.';

      setError(backendError);
    } finally {
      setDeactivating(false);
    }
  };

  const keepCurrentPlan = () => {
    setAiPlan(null);
    setShowSavedPlan(true);
    setError(null);
    setSuccessMessage('Your current saved diet plan is still active.');
  };

  const loadPuter = async () => {
    const puterModule = await import('@heyputer/puter.js');
    return puterModule.default || puterModule;
  };

  const generateAIPlans = async () => {
    try {
      if (!userData) {
        setError('User information not found.');
        return;
      }

      setAiLoading(true);
      setError(null);
      setSuccessMessage('');
      setRawAiPlan('');

      const bloodPressure = userData.bp || userData.blood_pressure || 'normal';

      const bmi = calculateBMI(userData.height, userData.weight);
      const bmiCategory = getBMICategory(bmi);
      const bmiGoalGuidance = getBmiGoalGuidance(bmiCategory, userData.goal);

      const prompt = `
You are a professional health and nutrition assistant for a fitness app called HealthMate.

Generate a personalized diet plan for the user based on the provided user information.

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
If the user's selected goal does not match the user's BMI category or health condition, do not blindly follow the unsafe goal. Prioritize the user's current health condition and create the safest practical plan.

Response Rules:
1. Return ONLY valid JSON.
2. Do not use markdown.
3. Do not use code block.
4. Do not write any explanation before or after the JSON.
5. Keep the plan practical, beginner-friendly, and safe.
6. Do not give medical diagnosis.
7. If diabetes or blood pressure is not normal, include clear precautions.
8. Use simple language suitable for a normal user.
9. Keep every field concise but useful.
10. Do not leave any field empty.

Return the JSON using exactly this structure:

{
  "plan_type": "diet",
  "title": "Personalized Diet Plan",
  "short_description": "A short summary of the diet plan in 1 or 2 sentences.",
  "goal_label": "Readable goal name such as Weight Loss, Weight Gain, or Maintain Weight",
  "card": {
    "calories": "Approximate daily calories",
    "meals": "Example: 3 meals + 2 snacks",
    "focus": "Main nutrition focus",
    "points": [
      "Short card point 1",
      "Short card point 2",
      "Short card point 3"
    ]
  },
  "overview": "Brief explanation of why this diet plan suits the user.",
  "daily_target": {
    "calories": "Approximate daily calorie target",
    "protein": "Approximate protein target",
    "carbohydrates": "Carbohydrate recommendation",
    "fats": "Healthy fat recommendation",
    "water": "Daily water intake recommendation"
  },
  "meal_plan": {
    "breakfast": [
      "Item 1",
      "Item 2",
      "Item 3"
    ],
    "mid_morning_snack": [
      "Item 1",
      "Item 2"
    ],
    "lunch": [
      "Item 1",
      "Item 2",
      "Item 3"
    ],
    "evening_snack": [
      "Item 1",
      "Item 2"
    ],
    "dinner": [
      "Item 1",
      "Item 2",
      "Item 3"
    ]
  },
  "foods_to_avoid": [
    "Food 1",
    "Food 2",
    "Food 3"
  ],
  "health_tips": [
    "Tip 1",
    "Tip 2",
    "Tip 3"
  ],
  "precautions": [
    "Precaution 1",
    "Precaution 2",
    "Precaution 3"
  ],
  "disclaimer": "This plan is for general wellness guidance only. Consult a qualified healthcare professional for medical advice."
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

      setRawAiPlan(responseText);

      try {
        const parsedPlan = JSON.parse(cleanedJson);

        setAiPlan(parsedPlan);
        setShowSavedPlan(true);
        setSuccessMessage(
          'Diet plan generated successfully. Review it and activate it if you want to save it.'
        );
      } catch (parseError) {
        console.error('Diet plan parse error:', parseError);
        console.log('Raw AI text:', responseText);

        setError(
          'AI generated the plan, but there was a problem parsing it. Check console for details.'
        );
      }
    } catch (error) {
      console.error('Full Puter Error:', error);

      const errorMessage =
        error?.error?.message ||
        error?.message ||
        error?.code ||
        JSON.stringify(error);

      setError(`Failed to generate AI diet plan. Reason: ${errorMessage}`);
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

  const getPlanForDisplay = () => {
    if (aiPlan) return aiPlan;

    if (savedDietPlan?.plan_data) {
      return savedDietPlan.plan_data;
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
                <h3 className="fw-bold mb-2">Personalized Diet Plan</h3>
                <p className="text-muted mb-0">
                  Generate a safe nutrition plan based on your health profile,
                  BMI, goal, and activity level.
                </p>
              </div>

              <span className="badge rounded-pill bg-light text-dark border">
                AI nutrition
              </span>
            </div>

            <div className="row g-3 my-4">
              <div className="col-md-4">
                {renderSmallStat('Goal', goalLabel)}
              </div>

              <div className="col-md-4">
                {renderSmallStat('Calories', 'Estimated after generation')}
              </div>

              <div className="col-md-4">
                {renderSmallStat('Meal Pattern', 'Balanced daily meals')}
              </div>
            </div>

            <div className="alert alert-light border mb-4">
              <small>
                A generated plan will be shown as a preview first. It will only
                be saved after you activate it.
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
                Health-aware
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
              onClick={generateAIPlans}
              disabled={aiLoading}
            >
              {aiLoading
                ? 'Generating Your Diet Plan...'
                : 'Generate Your Personalized Diet Plan'}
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
                <h3 className="fw-bold mb-2">Active Diet Plan</h3>
                <p className="text-muted mb-0">
                  You have an active saved diet plan. You can view it, try a new
                  preview, or deactivate it from the full plan view.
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
                  savedDietPlan?.title || 'Personalized Diet Plan'
                )}
              </div>

              <div className="col-md-4">
                {renderSmallStat(
                  'Goal',
                  savedDietPlan?.goal_label ||
                    formatGoal(savedDietPlan?.goal_type)
                )}
              </div>

              <div className="col-md-4">
                {renderSmallStat(
                  'Calories',
                  savedDietPlan?.card_data?.calories ||
                    savedDietPlan?.daily_calorie_target ||
                    'Saved'
                )}
              </div>
            </div>

            <div className="alert alert-light border mb-4">
              <small>
                Your active plan stays saved until you deactivate it or activate
                a newly generated preview plan.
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
                onClick={generateAIPlans}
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
    if (aiPlan) {
      return (
        <div className="alert alert-light border mt-4 mb-0">
          <h6 className="fw-bold mb-2">Preview Plan</h6>

          <p className="mb-3">
            This plan is only a preview. Activate it if you want to save and use
            it as your current diet plan.
          </p>

          <div className="d-flex flex-wrap gap-2">
            <button
              className="btn soft-btn-primary px-4 rounded-pill"
              onClick={activateDietPlan}
              disabled={activating || aiLoading}
            >
              {activating ? 'Activating...' : 'Activate This Plan'}
            </button>

            <button
              className="btn soft-btn-outline px-4 rounded-pill"
              onClick={generateAIPlans}
              disabled={aiLoading || activating}
            >
              {aiLoading ? 'Generating...' : 'Try New Plan'}
            </button>

            {savedDietPlan && (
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

    if (savedDietPlan) {
      return (
        <div className="alert alert-light border mt-4 mb-0">
          <h6 className="fw-bold mb-2">Active Plan</h6>

          <p className="mb-3">
            This is your active saved diet plan. You can deactivate it if you no
            longer want to use this plan.
          </p>

          <div className="d-flex flex-wrap gap-2">
            <button
              className="btn soft-btn-outline px-4 rounded-pill"
              onClick={generateAIPlans}
              disabled={aiLoading || deactivating}
            >
              {aiLoading ? 'Generating...' : 'Try New Plan'}
            </button>

            <button
              className="btn btn-outline-danger px-4 rounded-pill"
              onClick={deactivateDietPlan}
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
                  {plan.title || 'Saved Diet Plan'}
                </h3>

                <p className="text-muted mb-0">
                  {plan.short_description ||
                    'Your personalized diet plan is ready.'}
                </p>
              </div>

              <span className="badge rounded-pill bg-light text-dark border">
                {aiPlan ? 'Preview plan' : 'Active plan'}
              </span>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-md-4">
                {renderSmallStat('Goal', plan.goal_label)}
              </div>

              <div className="col-md-4">
                {renderSmallStat('Calories', plan.card?.calories)}
              </div>

              <div className="col-md-4">
                {renderSmallStat('Meals', plan.card?.meals)}
              </div>
            </div>

            <div className="p-4 rounded-4 bg-light border mb-4">
              <h5 className="fw-bold mb-2">Overview</h5>
              <p className="mb-0 text-muted">{plan.overview}</p>
            </div>

            <h5 className="fw-bold mt-4 mb-3">Daily Target</h5>

            <div className="row g-3 mb-4">
              <div className="col-md-4">
                {renderSmallStat('Calories', plan.daily_target?.calories)}
              </div>

              <div className="col-md-4">
                {renderSmallStat('Protein', plan.daily_target?.protein)}
              </div>

              <div className="col-md-4">
                {renderSmallStat(
                  'Carbohydrates',
                  plan.daily_target?.carbohydrates
                )}
              </div>

              <div className="col-md-6">
                {renderSmallStat('Healthy Fats', plan.daily_target?.fats)}
              </div>

              <div className="col-md-6">
                {renderSmallStat('Water Intake', plan.daily_target?.water)}
              </div>
            </div>

            <h5 className="fw-bold mt-4 mb-3">Meal Plan</h5>

            <div className="row g-3">
              <div className="col-md-6">
                <div className="p-3 rounded-3 bg-light border h-100">
                  <h6 className="fw-bold">Breakfast</h6>
                  {renderList(plan.meal_plan?.breakfast)}
                </div>
              </div>

              <div className="col-md-6">
                <div className="p-3 rounded-3 bg-light border h-100">
                  <h6 className="fw-bold">Mid Morning Snack</h6>
                  {renderList(plan.meal_plan?.mid_morning_snack)}
                </div>
              </div>

              <div className="col-md-6">
                <div className="p-3 rounded-3 bg-light border h-100">
                  <h6 className="fw-bold">Lunch</h6>
                  {renderList(plan.meal_plan?.lunch)}
                </div>
              </div>

              <div className="col-md-6">
                <div className="p-3 rounded-3 bg-light border h-100">
                  <h6 className="fw-bold">Evening Snack</h6>
                  {renderList(plan.meal_plan?.evening_snack)}
                </div>
              </div>

              <div className="col-md-6">
                <div className="p-3 rounded-3 bg-light border h-100">
                  <h6 className="fw-bold">Dinner</h6>
                  {renderList(plan.meal_plan?.dinner)}
                </div>
              </div>
            </div>

            <div className="row g-3 mt-4">
              <div className="col-lg-4">
                <div className="p-3 rounded-3 bg-light border h-100">
                  <h6 className="fw-bold">Foods to Avoid</h6>
                  {renderList(plan.foods_to_avoid)}
                </div>
              </div>

              <div className="col-lg-4">
                <div className="p-3 rounded-3 bg-light border h-100">
                  <h6 className="fw-bold">Health Tips</h6>
                  {renderList(plan.health_tips)}
                </div>
              </div>

              <div className="col-lg-4">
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
    if (savedDietPlan && !showSavedPlan && !aiPlan) {
      return renderSavedPlanCard();
    }

    if (showSavedPlan || aiPlan) {
      return renderPlanDetails();
    }

    return renderGenerateCard();
  };

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <DashboardLayout
      title="Diet Plans"
      subtitle="Explore meal plans based on your fitness goals"
    >
      <div className="premium-page-banner banner-diet mb-4">
        <div>
          <h2 className="fw-bold mb-2">Nutrition that supports your goals</h2>
          <p className="mb-0" style={{ maxWidth: '580px' }}>
            Generate a personalized nutrition plan, preview it first, and
            activate it only when it fits your preference.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {successMessage && (
        <div className="alert alert-success">{successMessage}</div>
      )}

      {rawAiPlan && error && (
        <div className="premium-card mt-3">
          <div className="card-body p-4">
            <h5 className="fw-bold">Raw AI Response</h5>
            <pre style={{ whiteSpace: 'pre-wrap' }}>{rawAiPlan}</pre>
          </div>
        </div>
      )}

      <div className="row g-4">{renderMainContent()}</div>
    </DashboardLayout>
  );
}

export default DietPlans;