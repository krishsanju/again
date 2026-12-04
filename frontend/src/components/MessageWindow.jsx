import React, { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import './MessageWindow.css';

function MessageWindow({ messages, loading, error }) {
  const { user } = useAuth();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (loading) return <div>Loading secure chat...</div>;
  if (error) return <div style={{ color: 'red', padding: '1rem' }}>{error}</div>;

  return (
    <div className="message-window">
      {messages.map((msg, index) => (
        <div
          key={msg.id || `msg-${index}`}
          className={`message-bubble ${msg.senderId === user.sub ? 'sent' : 'received'}`}
        >
          {msg.decryptedContent !== undefined ? msg.decryptedContent : 'Decrypting...'}
          <div className="message-meta">
            {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString() : new Date().toLocaleTimeString()}
          </div>
        </div>
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
}

export default MessageWindow;