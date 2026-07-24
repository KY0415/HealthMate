// frontend/src/components/AIComponent.js

import { useState } from 'react';
import axios from 'axios';
import QuickMateSidebar from './QuickMateSidebar'; // Import the sidebar component
import SearchBar from './SearchBar'; // Import the search bar component
import PageTransition from './PageTransition'; // Import the page transition component
import './AIComponent.css'; // If you want to include all CSS in one file

function AIComponent() {
  const [response, setResponse] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAskAI = async () => {
    setLoading(true);
    setError("");

    try {
      const prompt = "What is the meaning of life?";  // Example prompt, replace it with dynamic input
      const res = await axios.post('http://127.0.0.1:8000/api/ai/get-ai-response/', { prompt });
      setResponse(res.data.ai_response);
    } catch (err) {
      setError("Failed to get response from AI.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-container">
      <QuickMateSidebar /> {/* Sidebar with chat history */}
      
      <PageTransition>
        <div className="main-content">
          <button onClick={handleAskAI} disabled={loading}>
            {loading ? "Loading..." : "Ask AI"}
          </button>

          {response && <div>AI Response: {response}</div>}
          {error && <div>{error}</div>}
        </div>
      </PageTransition>
      
      <SearchBar /> {/* Search bar at the bottom */}
    </div>
  );
}

export default AIComponent;