import React, { useState } from 'react';
import FormMode from './FormMode';
import ChatMode from './ChatMode';

const LogInteractionScreen = () => {
  const [mode, setMode] = useState('form'); // 'form' or 'chat'

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', justifyContent: 'center' }}>
        <button onClick={() => setMode('form')} style={{ padding: '10px 24px', background: mode === 'form' ? '#3b82f6' : '#e5e7eb', color: mode === 'form' ? 'white' : '#111827', border: 'none', borderRadius: '24px', cursor: 'pointer' }}>📋 Structured Form</button>
        <button onClick={() => setMode('chat')} style={{ padding: '10px 24px', background: mode === 'chat' ? '#3b82f6' : '#e5e7eb', color: mode === 'chat' ? 'white' : '#111827', border: 'none', borderRadius: '24px', cursor: 'pointer' }}>💬 Conversational AI</button>
      </div>
      {mode === 'form' ? <FormMode /> : <ChatMode />}
    </div>
  );
};

export default LogInteractionScreen;