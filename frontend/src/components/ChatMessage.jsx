import React from 'react';

const ChatMessage = ({ role, content }) => {
  const isUser = role === 'user';
  return (
    <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
      <div style={{
        maxWidth: '70%',
        padding: '8px 12px',
        borderRadius: '16px',
        background: isUser ? '#3b82f6' : '#f3f4f6',
        color: isUser ? 'white' : '#111827',
        whiteSpace: 'pre-wrap'
      }}>
        <strong>{isUser ? 'You' : 'AI Agent'}:</strong> {content}
      </div>
    </div>
  );
};

export default ChatMessage;