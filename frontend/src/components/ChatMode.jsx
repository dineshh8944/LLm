import React, { useState } from 'react';
import axios from 'axios';
import ChatMessage from './ChatMessage';

const ChatMode = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', content: input };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput('');
    setLoading(true);
    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
      const res = await axios.post(`${API_BASE}/agent/chat`, {
        message: input,
        conversation_history: history
      });
      const assistantMsg = { role: 'assistant', content: res.data.response };
      setMessages([...updated, assistantMsg]);
    } catch (err) {
      setMessages([...updated, { role: 'assistant', content: 'Error: Could not reach agent.' }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', border: '1px solid #e5e7eb', borderRadius: '16px', padding: '1rem', background: 'white' }}>
      <h2>Conversational AI Agent</h2>
      <div style={{ height: '400px', overflowY: 'auto', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {messages.map((msg, idx) => (
          <ChatMessage key={idx} role={msg.role} content={msg.content} />
        ))}
        {loading && <div style={{ textAlign: 'center', color: '#6b7280' }}>Agent is thinking...</div>}
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="e.g., Log a meeting with Dr. Smith today at 2pm, sentiment positive, discussed new drug X"
          style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }}
        />
        <button onClick={sendMessage} disabled={loading} style={{ padding: '10px 20px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Send</button>
      </div>
      <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px' }}>Try: "Log meeting with Dr. Jones, attendees: Sarah, topics: new therapy, positive sentiment, outcomes: agreed to sample"</p>
    </div>
  );
};

export default ChatMode;