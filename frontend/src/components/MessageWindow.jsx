import React, { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import './MessageWindow.css';

function MessageWindow({ messages, loading, error, partnerName }) {
  const { user } = useAuth();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (loading) {
    return (
      <div className="message-window message-window--state">
        <div className="spinner" />
        <span>Unlocking encrypted chat...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="message-window message-window--state">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="message-window message-window--state">
        <div className="message-empty-card">
          <h3>Start the conversation</h3>
          <p>
            Say hello to {partnerName || 'your colleague'}. Your messages are encrypted before leaving your device.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="message-window">
      {messages.map((msg, index) => {
        const isSent = msg.senderId === user?.sub;
        const timeLabel = msg.createdAt
          ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        return (
          <div
            key={msg.id || `msg-${index}`}
            className={`message-row ${isSent ? 'is-sent' : 'is-received'}`}
          >
            <div className={`message-bubble ${isSent ? 'sent' : 'received'}`}>
              <div className="message-text">
                {msg.decryptedContent !== undefined ? msg.decryptedContent : 'Decrypting...'}
              </div>
              <div className="message-meta">{timeLabel}</div>
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
}

export default MessageWindow;
