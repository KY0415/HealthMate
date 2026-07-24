// frontend/src/services/aiService.js

import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api/ai_assistant/generate-response/';  // Replace with backend API URL

// Call to the backend to get Gemini response
export const getGeminiResponse = async (userInput) => {
    const response = await axios.post(API_URL, { user_input: userInput });
    return response.data;
};