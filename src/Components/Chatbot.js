import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './Chatbot.css';

const Chatbot = () => {
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi! I\'m your course assistant. Ask me anything!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(true); // State to manage visibility
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newUserMessage = { sender: 'user', text: input };
    setMessages(prev => [...prev, newUserMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/chatbot', {
        message: input
      });

      const botReply = response.data.response;
      setMessages(prev => [...prev, { sender: 'bot', text: botReply }]);
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'bot', text: 'Error connecting to chatbot.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') sendMessage();
  };

  const toggleVisibility = () => {
    setIsVisible(prev => !prev);
  };

  if (!isVisible) return null; // If not visible, return null to hide the component

  return (
    <div className="chatbot-container" style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      width: '300px',
      height: '400px',
      backgroundColor: 'white',
      borderRadius: '10px',
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
      zIndex: 1000,
    }}>
      <div className="card shadow-sm h-100">
        <div className="card-header bg-primary text-white text-center">
          <strong>LMS Chatbot Assistant</strong>
          <button
            onClick={toggleVisibility}
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              background: 'transparent',
              border: 'none',
              color: 'white',
              fontSize: '18px',
              cursor: 'pointer',
            }}
          >
            ×
          </button>
        </div>
        <div className="card-body d-flex flex-column justify-content-between" style={{ height: 'calc(100% - 75px)' }}>
          <div className="chat-messages flex-grow-1 overflow-auto p-2" style={{
            maxHeight: '300px',
            overflowY: 'auto',
            paddingRight: '10px',
          }}>
            {messages.map((msg, idx) => (
              <div key={idx} className={`d-flex mb-2 ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                <div className={`p-2 rounded ${msg.sender === 'user' ? 'bg-primary text-white' : 'bg-light border'}`} style={{
                  maxWidth: '80%',
                  wordWrap: 'break-word',
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && <div className="text-muted small">Bot is typing...</div>}
            <div ref={messagesEndRef} />
          </div>
          <div className="card-footer d-flex align-items-center p-2" style={{ borderTop: '1px solid #ddd' }}>
            <input
              type="text"
              className="form-control me-2"
              placeholder="Type your question..."
              value={input}
              ref={inputRef}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{
                borderRadius: '20px',
                paddingLeft: '10px',
                fontSize: '14px',
              }}
            />
            <button className="btn btn-primary" onClick={sendMessage} style={{
              borderRadius: '50%',
              padding: '10px',
              fontSize: '18px',
            }}>
              <i className="fas fa-paper-plane"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
