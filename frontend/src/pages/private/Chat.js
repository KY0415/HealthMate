import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import DashboardLayout from '../../layouts/DashboardLayout';

function Chat() {
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      text: 'Hello! I am QuickMate. How can I help you today?',
      sender: 'AI',
      time: 'Now',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const handleSendMessage = async () => {
    if (!message.trim()) return;

    const userText = message.trim();

    const userMessage = {
      text: userText,
      sender: 'You',
      time: 'Now',
    };

    setChatHistory((prev) => [...prev, userMessage]);
    setMessage('');
    setLoading(true);

    try {
      const response = await axios.post(
        'http://127.0.0.1:8000/api/agent/generate-response/',
        {
          user_input: userText,
        }
      );

      const aiMessage = {
        text: response.data.response || 'No response received.',
        sender: 'AI',
        time: 'Now',
      };

      setChatHistory((prev) => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage = {
        text: 'Sorry, I could not get a response right now.',
        sender: 'AI',
        time: 'Now',
      };

      setChatHistory((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, loading]);

  return (
    <DashboardLayout
      title="QuickMate"
      subtitle="Your smart AI assistant for guidance, ideas, and support"
    >
      <div className="row g-4">
        {/* Right panel: main chat (no more chat history) */}
        <div className="col-lg-12">
          <div
            className="premium-card d-flex flex-column"
            style={{
              minHeight: 'calc(100vh - 180px)', // Adjust height
              overflowY: 'auto', // Make the chat scrollable
              padding: '20px',
            }}
          >
            {/* top mini banner */}
            {/* <div
              className="px-4 py-3"
              style={{
                background:
                  'linear-gradient(135deg, rgba(127,85,57,0.08) 0%, rgba(181,101,118,0.10) 100%)',
                borderBottom: '1px solid rgba(43,45,66,0.08)',
              }}
            >
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div>
                  <h5 className="fw-bold mb-1" style={{ color: '#2b2d42' }}>
                    QuickMate Assistant
                  </h5>
                  <small className="text-muted">
                    Ask questions, get suggestions, and explore ideas easily
                  </small>
                </div>
              </div>
            </div> */}

            {/* messages area */}
            <div
              className="flex-grow-1 p-4"
              style={{
                background: 'linear-gradient(180deg, #fdf8f3 0%, #fcf6f0 45%, #f9f1ea 100%)',
                maxHeight: '70vh',
                overflowY: 'auto', // Scrollable chat area
              }}
            >
              <div className="d-flex flex-column gap-3">
                {chatHistory.map((chat, index) => {
                  const isUser = chat.sender === 'You';

                  return (
                    <div
                      key={index}
                      className={`d-flex ${isUser ? 'justify-content-end' : 'justify-content-start'}`}
                    >
                      <div
                        style={{
                          maxWidth: '75%',
                          background: isUser
                            ? 'linear-gradient(135deg, #7f5539 0%, #b56576 100%)'
                            : 'linear-gradient(135deg, #ffffff 0%, #fdf7f1 100%)',
                          color: isUser ? '#ffffff' : '#2b2d42',
                          borderRadius: '20px',
                          padding: '14px 16px',
                          boxShadow: '0 10px 24px rgba(43,45,66,0.08)',
                          border: isUser
                            ? 'none'
                            : '1px solid rgba(43,45,66,0.06)',
                        }}
                      >
                        <div className="fw-semibold mb-1">
                          {chat.sender === 'You' ? 'You' : 'QuickMate'}
                        </div>
                        <div style={{ whiteSpace: 'pre-wrap' }}>{chat.text}</div>
                        <div
                          className={`mt-2 small ${isUser ? 'text-white-50' : 'text-muted'}`}
                        >
                          {chat.time}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {loading && (
                  <div className="d-flex justify-content-start">
                    <div
                      style={{
                        maxWidth: '75%',
                        background: 'linear-gradient(135deg, #ffffff 0%, #fdf7f1 100%)',
                        color: '#2b2d42',
                        borderRadius: '20px',
                        padding: '14px 16px',
                        boxShadow: '0 10px 24px rgba(43,45,66,0.08)',
                        border: '1px solid rgba(43,45,66,0.06)',
                      }}
                    >
                      <div className="fw-semibold mb-1">QuickMate</div>
                      <div>Typing...</div>
                    </div>
                  </div>
                )}

                <div ref={chatEndRef}></div>
              </div>
            </div>

            {/* bottom input area */}
            <div
              className="p-3 p-md-4"
              style={{
                background: 'rgba(253,248,243,0.95)',
                borderTop: '1px solid rgba(43,45,66,0.08)',
              }}
            >
              <div
                className="d-flex align-items-end gap-2 gap-md-3"
                style={{
                  background: '#ffffff',
                  borderRadius: '22px',
                  padding: '10px',
                  boxShadow: '0 12px 28px rgba(43,45,66,0.08)',
                  border: '1px solid rgba(43,45,66,0.08)',
                }}
              >
                <textarea
                  className="form-control border-0 shadow-none"
                  rows="1"
                  placeholder="Message QuickMate..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  style={{
                    resize: 'none',
                    background: 'transparent',
                    minHeight: '46px',
                  }}
                />

                <button
                  className="btn soft-btn-primary rounded-pill px-4"
                  onClick={handleSendMessage}
                  disabled={loading}
                >
                  {loading ? 'Sending...' : 'Send'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Chat;